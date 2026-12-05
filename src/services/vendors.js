import {
  Timestamp,
  collection,
  doc,
  onSnapshot,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase.js'

function getDefaultSpecialEnd() {
  const end = new Date()
  end.setHours(22, 0, 0, 0)

  if (end.getTime() <= Date.now()) {
    end.setDate(end.getDate() + 1)
  }

  return Timestamp.fromDate(end)
}

export function subscribeToVendors(onData, onError) {
  return onSnapshot(
    collection(db, 'vendors'),
    (snapshot) => {
      const vendors = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }))
      onData(vendors)
    },
    onError
  )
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
    batch.set(doc(db, 'vendors', id), vendor)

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
