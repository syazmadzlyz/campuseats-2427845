# Week 1 reflection

1. What is the difference between building a UI imperatively
   (plain DOM code) and declaratively (React)?

With plain DOM code, I write the steps to change the page.
With React, I describe what should appear, and React handles
updating the page.

2. Why must a component name start with a capital letter?

React uses capital letters to recognise custom components.
A lowercase name is treated as an HTML tag instead.

3. What does a fragment <>...</> do, and why not just use a <div>?

A fragment groups several elements so a component can return
them together. Unlike a div, it does not add an extra element
to the page.

4. Name one benefit of splitting the UI into small components.

It makes the code easier to manage. For example, I can edit
the Header component without changing the food card code.

## Week 6

1. Explain, step by step, what happens from the moment you click
   Place order until the new order appears on your Orders page.
   Name the functions in your own code that run, and say why you
   never call setOrders yourself.

When I click Place order, CheckoutForm validates the fields in
handleSubmit and sends the details to handlePlaceOrder in
CartPage.jsx. Then handlePlaceOrder calls placeOrders in
src/services/orders.js, which groups the cart items by vendorId
and uses writeBatch to write one order per stall into Firestore
with serverTimestamp(). After that finishes, clearCart() empties
the cart and navigate('/orders') opens the Orders page. On the
Orders page, useMyOrders calls subscribeToMyOrders, which listens
to my orders with onSnapshot. I do not call setOrders myself
because Firestore sends the new order straight to the listener,
and the listener updates the state for me.

2. Why is orders a top-level collection, and why does each order
   copy vendorName and each item's name and price instead of
   storing only IDs?

orders is a top-level collection because both students and vendors
need to query it in different ways. A student filters orders by
studentUid, while a vendor will later filter by vendorId. If
orders were tucked inside one side as a subcollection, the other
side would be harder to query and secure. Each order also copies
vendorName, item names and prices so the saved order acts like a
receipt. Even if a stall changes a dish name or price later, my
past order still shows what I actually bought and paid, and the
Orders page can render it in one read.

3. Your personal feature: which Firestore path and fields hold
   its data, and which line of your code reads it? Paste that
   line.

My personal feature is the daily special with countdown. Its data
lives in each vendor's menu subcollection at
vendors/{vendorId}/menu/{itemId}, using the fields special (true)
and specialEndsAt (a Firestore Timestamp). subscribeToMenu in
src/services/vendors.js reads those items live with onSnapshot,
and SpecialBanner.jsx reads the end time on this line:

const endDate = getSpecialEndDate(item.specialEndsAt)
