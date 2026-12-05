import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase.js'

export const STATUSES = ['Received', 'Preparing', 'Ready', 'Collected']

export async function placeOrders(user, cart, details) {
  const byVendor = new Map()

  for (const line of cart) {
    if (!line.item.vendorId) {
      throw new Error('Some items in your cart are outdated. Remove them and add again from the menu.')
    }

    const lines = byVendor.get(line.item.vendorId) ?? []
    byVendor.set(line.item.vendorId, [...lines, line])
  }

  const batch = writeBatch(db)

  for (const [vendorId, lines] of byVendor) {
    const ref = doc(collection(db, 'orders'))
    batch.set(ref, {
      studentUid: user.uid,
      studentName: details.name,
      mahallah: details.mahallah,
      pickupTime: details.pickupTime,
      vendorId,
      vendorName: lines[0].item.vendorName,
      vendorOwnerUid: lines[0].item.vendorOwnerUid ?? null,
      items: lines.map(({ item, qty }) => ({
        itemId: item.id,
        name: item.name,
        price: item.price,
        qty,
      })),
      total: lines.reduce((sum, { item, qty }) => sum + item.price * qty, 0),
      status: 'Received',
      createdAt: serverTimestamp(),
    })
  }

  await batch.commit()
}

export function subscribeToMyOrders(uid, onData, onError) {
  const q = query(
    collection(db, 'orders'),
    where('studentUid', '==', uid)
  )

  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }))

      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Date.now()) -
          (a.createdAt?.toMillis?.() ?? Date.now())
      )

      onData(orders)
    },
    onError
  )
}

export function subscribeToVendorOrders(ownerUid, onData, onError) {
  const q = query(
    collection(db, 'orders'),
    where('vendorOwnerUid', '==', ownerUid)
  )

  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }))

      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Date.now()) -
          (a.createdAt?.toMillis?.() ?? Date.now())
      )

      onData(orders)
    },
    onError
  )
}

export function updateOrderStatus(orderId, status) {
  return updateDoc(doc(db, 'orders', orderId), { status })
}

export function changePickupTime(orderId, pickupTime) {
  return updateDoc(doc(db, 'orders', orderId), { pickupTime })
}

export function cancelOrder(orderId) {
  return deleteDoc(doc(db, 'orders', orderId))
}
