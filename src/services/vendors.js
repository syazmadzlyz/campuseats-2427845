import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase.js'

const list = (snapshot) =>
  snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))

function getDefaultSpecialEnd() {
  const end = new Date()
  end.setHours(22, 0, 0, 0)

  if (end.getTime() <= Date.now()) {
    end.setDate(end.getDate() + 1)
  }

  return Timestamp.fromDate(end)
}

export function subscribeToVendors(onData, onError) {
  const q = query(
    collection(db, 'vendors'),
    where('approved', '==', true)
  )

  return onSnapshot(q, (snapshot) => onData(list(snapshot)), onError)
}

export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, 'vendors', vendorId),
    (snap) => {
      onData(snap.exists() ? { id: snap.id, ...snap.data() } : null)
    },
    onError
  )
}

export function subscribeToMenu(vendorId, onData, onError) {
  return onSnapshot(
    collection(db, 'vendors', vendorId, 'menu'),
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        vendorId,
        ...d.data(),
      }))
      onData(items)
    },
    onError
  )
}

export function subscribeToMyVendor(uid, onData, onError) {
  const q = query(
    collection(db, 'vendors'),
    where('ownerUid', '==', uid)
  )

  return onSnapshot(
    q,
    (snapshot) => onData(list(snapshot)[0] ?? null),
    onError
  )
}

export function subscribeToPendingVendors(onData, onError) {
  const q = query(
    collection(db, 'vendors'),
    where('approved', '==', false)
  )

  return onSnapshot(q, (snapshot) => onData(list(snapshot)), onError)
}

export function applyAsVendor(user, { name, location, openHours }) {
  return addDoc(collection(db, 'vendors'), {
    name,
    location,
    openHours,
    isOpen: false,
    approved: false,
    ownerUid: user.uid,
    createdAt: serverTimestamp(),
  })
}

export async function approveVendor(vendor) {
  const batch = writeBatch(db)
  batch.update(doc(db, 'vendors', vendor.id), { approved: true })
  batch.update(doc(db, 'users', vendor.ownerUid), { role: 'vendor' })
  await batch.commit()
}

export function setVendorOpen(vendorId, isOpen) {
  return updateDoc(doc(db, 'vendors', vendorId), { isOpen })
}

export async function addMenuItem(vendorId, item) {
  const ref = doc(collection(db, 'vendors', vendorId, 'menu'))
  await setDoc(ref, {
    ...item,
    photoUrl: item.photoUrl || null,
    available: true,
  })
}

export function setItemAvailable(vendorId, itemId, available) {
  return updateDoc(
    doc(db, 'vendors', vendorId, 'menu', itemId),
    { available }
  )
}

export function deleteMenuItem(vendorId, itemId) {
  return deleteDoc(doc(db, 'vendors', vendorId, 'menu', itemId))
}

export async function setDailySpecial(vendorId, menu, itemId, endsAtValue) {
  const batch = writeBatch(db)
  const endDate = new Date(endsAtValue)

  for (const item of menu) {
    if (item.id !== itemId && item.special) {
      batch.update(doc(db, 'vendors', vendorId, 'menu', item.id), {
        special: false,
        specialEndsAt: null,
      })
    }
  }

  batch.update(doc(db, 'vendors', vendorId, 'menu', itemId), {
    special: true,
    specialEndsAt: Timestamp.fromDate(endDate),
  })

  await batch.commit()
}

export function subscribeToSpecials(vendors, onData, onError) {
  const byVendor = new Map()

  const unsubscribes = vendors.map((vendor) =>
    subscribeToMenu(
      vendor.id,
      (items) => {
        const vendorSpecials = items
          .filter((item) => item.special)
          .map((item) => ({ vendor, item }))

        byVendor.set(vendor.id, vendorSpecials)

        const allSpecials = vendors.flatMap(
          (v) => byVendor.get(v.id) ?? []
        )
        onData(allSpecials)
      },
      onError
    )
  )

  return () => {
    for (const unsubscribe of unsubscribes) {
      unsubscribe()
    }
  }
}

export async function seedDemoData(vendors) {
  const batch = writeBatch(db)
  const defaultSpecialEnd = getDefaultSpecialEnd()

  for (const { menu, id, ...vendor } of vendors) {
    batch.set(doc(db, 'vendors', id), {
      ...vendor,
      approved: true,
      ownerUid: null,
    })

    for (const { id: itemId, ...item } of menu) {
      const menuItem = item.special
        ? {
            ...item,
            specialEndsAt: item.specialEndsAt
              ? Timestamp.fromDate(new Date(item.specialEndsAt))
              : defaultSpecialEnd,
          }
        : item

      batch.set(doc(db, 'vendors', id, 'menu', itemId), menuItem)
    }
  }

  await batch.commit()
}
