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

## Week 7

1. Copy one rule from your firestore.rules (the order or the menu
   rule) and explain it line by line: who is allowed, and which
   condition stops everyone else.

match /menu/{itemId} {
  allow read: if true;
  allow write: if isAdmin() || (signedIn() && vendorOwner(vendorId) == request.auth.uid);
}

The first line matches any item inside a vendor's menu
subcollection. The second line allows anyone, including guests
who have not signed in, to read the menu so they can browse food
items. The third line controls creating, editing and deleting
menu items, including prices and specialEndsAt. Only an admin or
the signed-in user whose uid matches that vendor's ownerUid is
allowed to write. Everyone else, including students and owners
of other stalls, fails both isAdmin() and the vendorOwner check,
so Firestore rejects their write with permission-denied.

2. For users, vendors, menu and orders: who can read and who can
   write each one, according to your rules?

For users/{uid}, only that user or an admin can read it; a user
can create their own profile only with role set to student, can
update their own document only without changing their role, and
only an admin can change roles or delete a user. For
vendors/{vendorId}, anyone can read approved stalls while owners
and admins can also read unapproved ones; signed-in users can
apply by creating an unapproved stall owned by themselves, owners
can update details without changing approved or ownerUid, and
only an admin can approve or delete a stall. For menu items,
everyone can read, and only the stall owner or an admin can
write. For orders, only the student who placed it, the stall's
vendorOwnerUid, or an admin can read it; students can create an
order for themselves with status Received and the real
vendorOwnerUid, update only pickupTime or delete only while
Received, while the stall owner can update only the status field.

3. Why is hiding the vendor buttons in React not enough to stop a
   student changing a menu price? What actually stops it?

Hiding buttons or guarding routes with RoleRoute only changes
what appears on the screen inside the user's browser. Because
the Firebase config and client code run in the browser, any
student can open DevTools or call updateDoc directly against
Firestore and try to change a price or specialEndsAt. What
actually stops them is firestore.rules running on Google's
servers. Every read and write is checked on the server before
the database touches the document, so any request from a user
who does not match the rule is rejected with permission-denied.

## Week 8

1. List your tests (at least 3). For each: what it checks, and
   what bug it would catch.

First, validation.test.js checks validateCheckout with a valid
order, empty fields, and a pickup time outside 07:00 to 22:00.
It would catch bugs where checkout accepts blank fields or lets
a student pick a time after the cafeteria closes. Second,
MenuItemCard.test.jsx checks that the dish name and two-decimal
price render, that clicking Add to cart calls onAdd with the
item, and that a sold-out item disables its button. It would
catch broken price formatting or letting users add sold-out
items. Third, ProtectedRoute.test.jsx mocks useAuth to check
that guests are redirected to /login while signed-in users see
/orders, catching broken route guards. Fourth, features.test.js
uses fake timers to test my daily special countdown at 2 hours
5 minutes, under 1 minute, and already ended, catching
countdown formatting or negative-time bugs.

2. Your deployment: the steps you ran, your live URL, and one
   problem you hit (e.g. 404 on refresh) with its fix.

To deploy CampusEats, I set up firebase.json pointing hosting
to the dist folder with a single-page app rewrite from ** to
/index.html, and pointed firestore.rules so rules deploy with
the app. Then I ran firebase login and npm run deploy, which
built the production bundle with Vite and uploaded dist and
firestore.rules to Firebase Hosting. My live URL is
https://campuseats-2427845.web.app. Without the rewrite rule in
firebase.json, opening /orders or /vendor/2427845-masakan-panas
directly in a new tab returns a 404 error, so adding the rewrite
to /index.html fixed deep links on the live site.

3. One decision from Weeks 5–8 you would make differently now,
   and why.

If I started Weeks 5–8 again, I would plan the Firestore data
shape for roles and vendor ownership from Week 6 instead of
adding ownerUid and approved later in Week 7. Having approved
and ownerUid in place earlier would have avoided re-seeding
overwriting my shop's ownerUid and leaving old Week 6 orders
with vendorOwnerUid set to null. It would also have made
testing the vendor dashboard and security rules smoother right
from the start.
