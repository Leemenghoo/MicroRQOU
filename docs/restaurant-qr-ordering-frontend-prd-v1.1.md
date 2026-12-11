# Restaurant QR Ordering UI

## Frontend-Only Product Requirements Document (PRD)

**Version:** 1.1\
**Project type:** Open-source, multi-restaurant restaurant ordering
interface\
**Document status:** Updated requirements\
**Implementation scope:** Frontend screens and interactions only. No
backend.

------------------------------------------------------------------------

## 1. Project Overview

Build the frontend of a web platform for restaurants, eateries, and
pubs. A restaurant owner should be able to use the interface to set up a
restaurant profile, menu, tables, and staff-facing screens.

Customers scan a QR code on their table, open the restaurant's menu,
choose food, and submit an order through the customer interface.

The cashier handles the operational workflow: - Reviews and approves or
rejects customer orders. - Sees approved orders and their preparation
progress. - Marks food as delivered after the waiter tells the cashier
that it has been delivered. - Handles payment and closes the table in
the cashier interface.

Kitchen staff use a kitchen screen to see approved orders, mark them as
preparing, and mark them as ready.

**There is no waiter role or waiter dashboard in Version 1.1.** Waiters
continue their normal physical work. They do not need to use the website
or a phone.

**Customers can only browse the menu and place food orders.** They
cannot request the bill, pay online, or use other restaurant-management
functions.

### 1.1 Main product goals

1.  Create clear frontend screens for each required user role.
2.  Make the customer QR menu simple and mobile-friendly.
3.  Let the cashier manage incoming orders and the table workflow.
4.  Let kitchen staff manage food preparation.
5.  Let the cashier mark food as delivered based on verbal confirmation
    from the waiter.
6.  Show a combined bill for all orders in a dining session.
7.  Keep the interface simple enough for a small restaurant to use.

------------------------------------------------------------------------

## 2. Critical Scope: Frontend Only

This project is **frontend-only**.

The coding assistant must build the visual interface, navigation, forms,
buttons, dialogs, tables, cards, and frontend interactions needed to
demonstrate the workflows.

### 2.1 What to build

-   Frontend pages and layouts.
-   Responsive customer menu and ordering screens.
-   Restaurant owner dashboard screens.
-   Cashier dashboard screens.
-   Kitchen dashboard screens.
-   Forms and menus for managing sample restaurant data.
-   Interactive UI states such as tabs, filters, modals, cart updates,
    status buttons, and confirmation dialogs.
-   Mock data and local in-memory state to demonstrate the interface.
-   Clearly labelled sample/demo content.

### 2.2 What NOT to build

Do not build or integrate any backend-related functionality.

Specifically, do not implement: - Backend servers or server-side code. -
APIs or API integrations. - Database connections or database schemas. -
Real authentication or account registration services. - Real
authorization or permission enforcement. - Security systems or
protection mechanisms. - Session management, server sessions, or
persistent dining-session infrastructure. - Real QR-code-to-server
table/session validation. - Real-time services, sockets, or push
notifications. - Payment gateway integrations. - Real payment
processing. - File upload services or cloud storage. - Deployment
infrastructure or backend configuration.

Do not add backend code just because a screen contains a login form,
registration form, or data-management feature. For this frontend
version, these screens are visual demonstrations only.

### 2.3 Mock interaction rules

-   Use mock data to populate the screens.
-   Use frontend state to make buttons and controls behave in the
    demonstration.
-   Data may reset when the page is refreshed. Persistence is not
    required.
-   Simulate notifications and status changes in the interface; do not
    connect a real notification service.
-   A QR code may be displayed as a visual/demo asset or generated
    entirely on the frontend if the chosen frontend tools already
    support it. It must not depend on backend validation.
-   Do not claim that mock login, payment, ordering, or data changes are
    secure or production-ready.
-   Keep the UI structure clear so a backend can be integrated in a
    later project phase, but do not implement that backend now.

------------------------------------------------------------------------

## 3. User Roles and Interfaces

Version 1.1 has four roles/interfaces. Customers do not need an account.

### 3.1 Restaurant Owner

The owner-facing interface demonstrates how a restaurant owner manages
the restaurant's basic information.

Screens and actions: - Restaurant overview. - Restaurant name, logo,
address, and contact details form. - Menu category management. - Menu
item management. - Table management. - QR code display/download
interface. - Staff list and staff form (visual demonstration only). -
Basic daily order and sales summary. - Restaurant settings such as
currency and optional tax/service-charge display.

### 3.2 Cashier

The cashier is the main operator of the restaurant system.

Screens and actions: - Overview dashboard. - Incoming customer orders. -
Approve or reject pending orders. - Edit a pending order before
approval. - View active tables and dining sessions. - View order
preparation status. - Mark an order as delivered after the waiter
verbally confirms delivery. - View bill requests only if represented as
a manual cashier workflow; customers do not submit bill requests through
the website. - Open a table's bill when the customer asks for it in
person. - Record a demo cash payment. - View or print a demo receipt. -
Close a dining session after payment and completion checks.

**Delivery responsibility:** The waiter physically delivers the food.
The waiter tells the cashier when delivery is complete. The cashier then
clicks **Mark as Delivered/Served** in the cashier interface. There is
no waiter account, waiter dashboard, or waiter phone workflow.

### 3.3 Kitchen Staff

The kitchen interface is focused only on food preparation.

Screens and actions: - View orders approved by the cashier. - View food
names, quantities, table numbers, and special instructions. - Mark an
order as Preparing. - Mark an order as Ready.

Kitchen staff do not manage payments, receipts, restaurant settings, or
table closure.

### 3.4 Customer

The customer uses a public, mobile-friendly menu after scanning a table
QR code.

Customer capabilities are deliberately limited to: - View restaurant
name and logo. - See the table number. - Browse food categories and
available menu items. - View food descriptions, images, and prices. -
Add items to a cart. - Change quantities or remove items from the
cart. - Add optional food preparation instructions. - Review and submit
an order. - See a simple confirmation that the order was submitted.

Customers cannot: - Request the bill through the website. - Pay through
the website. - View cashier or kitchen screens. - Manage tables. -
Manage restaurant information. - Create an account or log in in this
version. - Submit a waiter/service request through the website.

When customers want to pay, they follow the normal restaurant process
and call a waiter or staff member in person. The cashier then opens the
table and handles the bill.

### 3.5 Platform Administrator

A platform administrator screen is not required for this frontend MVP
unless needed as a simple visual placeholder. Do not build
platform-level administration functionality as part of the initial
scope.

------------------------------------------------------------------------

## 4. Core Product Concepts

Keep these concepts separate in the UI and sample data.

### 4.1 Restaurant

A restaurant is a workspace with its own profile, menu, tables, staff
list, orders, and reports.

For the frontend demonstration, use sample restaurant data. Do not
implement real multi-tenant data isolation or backend access controls.

### 4.2 Table

A table represents a physical dining table.

The owner can: - Create and edit table names/numbers. - View whether a
table is available or occupied. - View its demo QR code.

### 4.3 Dining Session

A dining session represents one group's visit to one table.

A dining session: - Belongs to one table. - Can contain multiple
orders. - Remains active while customers are dining. - Is closed by the
cashier after payment and completion checks.

For this frontend-only version, demonstrate dining sessions with mock
data and frontend state. Do not implement real server-side session
handling.

### 4.4 Order

An order represents one submission of food requests.

Each order should visually show: - Order reference. - Table number. -
Dining session reference. - Submission time. - Items, quantities, and
item instructions. - Order status. - Order subtotal.

One dining session may contain multiple orders.

### 4.5 Bill and Payment

A bill combines all relevant orders in one dining session.

For the frontend demonstration: - Show the combined item list and
total. - Allow the cashier to select a demo payment method, initially
cash. - Allow the cashier to mark the demo bill as paid. - Show a sample
receipt. - Do not process real money or connect a payment provider.

------------------------------------------------------------------------

## 5. Restaurant Setup Screens

### 5.1 Restaurant Profile

Create a form screen containing: - Restaurant name. - Logo placeholder
or frontend-only image selection/preview. - Address. - Contact number. -
Short description (optional). - Currency. - Optional tax and
service-charge settings.

The form should demonstrate editing and saving changes in frontend state
only.

### 5.2 Menu Categories

The owner can use the UI to: - View categories. - Add a category. - Edit
a category. - Reorder categories if practical. - Hide or deactivate a
category.

### 5.3 Menu Items

The owner can use the UI to: - View menu items. - Add an item. - Edit an
item. - Set its name, description, price, category, and image preview. -
Mark an item Available or Unavailable.

An unavailable item should appear disabled or clearly unavailable in the
customer menu demo.

### 5.4 Tables and QR Codes

The owner can use the UI to: - View tables. - Add a table. - Edit a
table name/number. - View its status. - Open a QR code preview. -
Demonstrate downloading or printing a QR code if feasible with
frontend-only tools.

Use demo QR values. Do not implement real backend validation or
table-session security.

### 5.5 Staff Management

Provide a simple visual staff-management screen: - Staff list. - Staff
name. - Role (Owner, Cashier, Kitchen). - Add/edit staff form. -
Active/inactive display.

This is a UI demonstration only. Do not implement real account creation,
authentication, or access-control enforcement.

------------------------------------------------------------------------

## 6. Customer Ordering Screens and Flow

### 6.1 Customer Opens the Menu

The customer scans a table QR code and opens a mobile-friendly menu
page.

The demo page should show: - Restaurant logo and name. - Table number. -
Menu categories. - Available menu items. - Item images, descriptions,
and prices. - Cart access.

### 6.2 Browse and Add Food

Customers can: - Browse categories. - Open item details. - Choose
quantity. - Add an optional preparation note. - Add items to the cart.

Unavailable items cannot be added to the cart.

### 6.3 Cart

The cart should allow customers to: - Review selected items. - Increase
or decrease quantities. - Remove items. - See the subtotal. - Return to
the menu. - Submit the order.

### 6.4 Submit Order

When the customer submits: 1. Show an order confirmation state. 2. Add a
mock order to frontend state. 3. Display its order reference and table
number. 4. Indicate that the order is waiting for cashier approval.

Do not call an API or save to a database.

### 6.5 Multiple Orders at One Table

A customer may return to the menu and submit another order during the
same active dining session.

Example: - Order #001: two burgers and one coffee. - Order #002: one
pizza and two juices. - Order #003: one serving of fries.

All orders should be displayed under the same demo dining session and
included in its combined bill.

### 6.6 Customer Scope Ends at Ordering

After submission, show a simple confirmation and, if useful, a basic
order-status display.

Do not add: - Request Bill button. - Request Waiter button. - Online
payment button. - Checkout/payment flow. - Customer account or login. -
Customer order-history account page.

Customers who want to pay must call a waiter or staff member in person.

------------------------------------------------------------------------

## 7. Cashier Screens and Workflow

### 7.1 Cashier Overview

Show useful summary cards, such as: - New pending orders. - Orders being
prepared. - Orders ready for delivery. - Occupied tables. - Tables
awaiting payment.

Use realistic sample data.

### 7.2 Incoming Orders

Each pending order card should show: - Order reference. - Table
number. - Submission time. - Items and quantities. - Special
instructions. - Subtotal. - Approve and Reject actions.

New orders should be visually prominent in the demo.

### 7.3 Approve or Reject

The cashier can: - Accept a pending order. - Reject a pending order. -
Enter a rejection reason. - Review the order before deciding.

When accepted: - Change its mock status to Accepted. - Make it appear on
the kitchen screen.

When rejected: - Change its mock status to Rejected. - Display the
rejection state in the demo customer view.

### 7.4 Edit Before Approval

The cashier may edit a pending order before approving it: - Change item
quantities. - Remove an item. - Review the updated total.

Show that the order was edited. Do not silently alter an already
accepted order.

### 7.5 Active Tables

Show a table overview with: - Table number. - Available or Occupied
state. - Active dining-session reference. - Number of orders. - Current
session total. - Order progress summary.

Clicking a table opens its details.

### 7.6 Table Details

The cashier can view: - Table number. - Dining-session reference. -
Session start time. - All orders in the session. - Each order's current
status. - Items and quantities. - Current combined total.

### 7.7 Mark Food as Delivered

This is a cashier responsibility in this version.

Physical workflow: 1. Kitchen marks an order Ready. 2. Waiter collects
and physically delivers the food. 3. Waiter tells the cashier that the
food has been delivered. 4. Cashier opens the order and clicks **Mark as
Delivered** or **Mark as Served**. 5. The UI updates the order status to
Served.

Do not create a waiter dashboard, waiter login, or waiter phone
interface.

### 7.8 Bill and Payment

There is no customer bill-request feature.

Normal workflow: 1. Customer finishes eating and calls a waiter or staff
member in person. 2. The waiter or staff member informs the cashier. 3.
Cashier opens the relevant table. 4. Cashier reviews all orders in the
active dining session. 5. Cashier generates the combined bill. 6.
Customer pays the cashier. 7. Cashier records the demo payment. 8.
Cashier generates or displays the receipt. 9. Cashier closes the dining
session.

For Version 1.1, demonstrate cash payment only. Do not integrate online
payments.

### 7.9 Close Table

The cashier can close a dining session after: - The bill is marked paid
in the demo. - No order is still Pending Approval. - No order is still
Preparing. - No order is Ready but not yet marked Served.

After closing: - Mark the dining session Closed. - Mark the table
Available. - Prevent new demo orders from being added to that closed
session. - Keep the completed session visible in history.

Show a warning if the cashier tries to close a session before these
conditions are met.

------------------------------------------------------------------------

## 8. Kitchen Screens and Workflow

### 8.1 Kitchen Order List

Show only orders accepted by the cashier.

Each order card should display: - Order reference. - Table number. -
Time accepted. - Food names. - Quantities. - Preparation instructions.

### 8.2 Preparation Actions

Kitchen staff can: 1. Open an accepted order. 2. Mark it Preparing. 3.
Mark it Ready when all items in that order are ready.

When marked Ready: - Update the mock order status. - Make it appear in
the cashier's Ready for Delivery area.

The kitchen screen must not include payment or table-closing controls.

------------------------------------------------------------------------

## 9. Status Definitions

### 9.1 Order Status

  -----------------------------------------------------------------------
  Status                  Meaning                 UI action owner
  ----------------------- ----------------------- -----------------------
  Pending Approval        Customer submitted the  Customer submission
                          order                   

  Accepted                Cashier approved the    Cashier
                          order                   

  Preparing               Kitchen started         Kitchen
                          preparing it            

  Ready                   All items in the order  Kitchen
                          are ready               

  Served                  Waiter delivered the    Cashier
                          food and informed       
                          cashier                 

  Rejected                Cashier rejected the    Cashier
                          pending order           

  Cancelled               Order was cancelled     Cashier/authorized
                          through an approved     staff
                          staff workflow          
  -----------------------------------------------------------------------

Normal progression:

**Pending Approval → Accepted → Preparing → Ready → Served**

Alternative progression:

**Pending Approval → Rejected**

Cancellation must remain visible in the order history.

### 9.2 Payment Status

Keep payment status separate from order status.

For the MVP UI, use: - Unpaid - Paid

An order can be Served while the dining session remains Unpaid.

### 9.3 Table Status

  Status      Meaning
  ----------- ---------------------------------
  Available   No active dining session
  Occupied    An active dining session exists

The cashier may see an additional visual indicator such as **Payment
Due**, but it should not be confused with a separate customer request.

### 9.4 Dining Session Status

  Status   Meaning
  -------- --------------------------------------------------
  Active   Customers are using the table
  Closed   Cashier completed payment and closed the session

Do not add a customer-triggered Awaiting Payment or Bill Requested
status in this version.

------------------------------------------------------------------------

## 10. Business Rules

1.  The project is frontend-only. Use mock data and frontend state.
2.  Do not implement backend, APIs, database, real authentication,
    security, or server-side sessions.
3.  The customer does not need to log in.
4.  The customer interface only supports browsing the menu and placing
    orders.
5.  Customers cannot request the bill through the website.
6.  Customers cannot pay through the website.
7.  Customers call a waiter or staff member in person when they want to
    pay.
8.  There is no waiter role or waiter dashboard.
9.  The waiter physically delivers food and verbally informs the
    cashier.
10. The cashier marks the order as Served/Delivered in the cashier
    interface.
11. The cashier approves or rejects every customer order.
12. Only accepted orders appear on the kitchen screen.
13. Kitchen staff mark orders Preparing and Ready.
14. One table can have only one active dining session at a time in the
    demo.
15. One dining session can contain multiple orders.
16. Additional orders at an occupied table belong to its active dining
    session.
17. The final bill combines all relevant orders in the dining session.
18. Order status and payment status are separate.
19. A Served order is not automatically Paid.
20. The cashier handles payment and table closure.
21. The cashier must not close a session with unpaid amounts or
    unfinished orders.
22. Historical demo orders and receipts remain visible after closure
    during the current frontend session.
23. Existing order item names and prices should remain unchanged if the
    menu is later edited in the demo.
24. Unavailable menu items cannot be added to the customer cart.
25. Bill splitting is not included.
26. Online payment is not included.
27. Inventory, supplier management, payroll, accounting, loyalty,
    promotions, delivery integration, and advanced reporting are not
    included.

------------------------------------------------------------------------

## 11. UI Structure and Navigation

### 11.1 Owner Dashboard

Suggested navigation: - Overview - Menu - Categories - Tables & QR
Codes - Staff - Order History - Reports - Restaurant Settings

### 11.2 Cashier Dashboard

Suggested navigation: - Overview - Incoming Orders - Active Tables -
Ready for Delivery - Bills & Payments - Receipts - Order History

The cashier overview should highlight: - New pending orders. - Orders
being prepared. - Orders ready for delivery. - Occupied tables. - Tables
with payment due.

### 11.3 Kitchen Dashboard

Suggested navigation or tabs: - New/Accepted - Preparing - Ready

Use large, readable order cards and simple status actions suitable for a
kitchen screen.

### 11.4 Customer Interface

The customer interface must be mobile-first.

Suggested screens: - Restaurant menu. - Category browsing. - Food item
details. - Cart. - Order confirmation. - Basic order status.

Do not show cashier, kitchen, owner, payment, bill-request, or waiter
controls.

------------------------------------------------------------------------

## 12. Visual and Interaction Expectations

-   Use a clean, modern restaurant-management design.
-   Prioritize readability and speed over decorative effects.
-   Make the customer menu mobile-first.
-   Make cashier and kitchen screens easy to scan quickly.
-   Use clear status labels and consistent status colors.
-   Provide empty states, loading-looking demo states, validation
    messages, and confirmation dialogs where useful.
-   Use sample restaurant data that makes the screens feel realistic.
-   Make every visible button perform a meaningful frontend demo action.
-   Avoid dead buttons and controls that imply a feature that does not
    exist.
-   Clearly label simulated behavior where necessary.
-   Ensure the layouts work on desktop, tablet, and mobile.

------------------------------------------------------------------------

## 13. Acceptance Criteria

### Frontend foundation

-   [ ] The application has a clear navigation structure for owner,
    cashier, kitchen, and customer interfaces.
-   [ ] The UI uses mock data only.
-   [ ] No backend or API is implemented.
-   [ ] No database connection is implemented.
-   [ ] No real authentication, authorization, security, or server-side
    session management is implemented.
-   [ ] Main layouts are responsive.

### Owner screens

-   [ ] Owner can interact with a demo restaurant profile form.
-   [ ] Owner can add, edit, and deactivate demo categories and menu
    items.
-   [ ] Owner can mark menu items available or unavailable.
-   [ ] Owner can add and edit demo tables.
-   [ ] Owner can view a QR code preview for a table.
-   [ ] Owner can view and edit a demo staff list.

### Customer screens

-   [ ] Customer can open a restaurant menu with a table number.
-   [ ] Customer can browse categories and available food.
-   [ ] Customer can add items to a cart.
-   [ ] Customer can edit quantities and remove items.
-   [ ] Customer can add preparation instructions.
-   [ ] Customer can submit an order.
-   [ ] Submission creates a mock pending order visible in the cashier
    interface.
-   [ ] Customer can submit additional orders to the same active demo
    dining session.
-   [ ] There is no Request Bill button.
-   [ ] There is no online payment flow.
-   [ ] There is no customer login or registration flow.

### Cashier screens

-   [ ] Cashier can see pending orders.
-   [ ] Cashier can approve or reject orders.
-   [ ] Cashier can edit a pending order before approval.
-   [ ] Approved orders appear in the kitchen interface.
-   [ ] Cashier can view active tables and their orders.
-   [ ] Cashier can mark a Ready order as Served after the waiter
    verbally confirms delivery.
-   [ ] Cashier can open a table and view its combined bill.
-   [ ] Cashier can record a simulated cash payment.
-   [ ] Cashier can view a simulated receipt.
-   [ ] Cashier can close a paid session when all orders are finished.

### Kitchen screens

-   [ ] Kitchen sees only cashier-approved demo orders.
-   [ ] Kitchen can mark orders Preparing.
-   [ ] Kitchen can mark orders Ready.
-   [ ] Ready orders appear in the cashier's Ready for Delivery area.

### Dining-session workflow

-   [ ] Multiple orders can belong to one active dining session.
-   [ ] The bill combines the session's orders.
-   [ ] The session cannot be closed while unpaid or unfinished.
-   [ ] Closing the session marks the table Available.
-   [ ] Completed demo records remain visible in history.

### Waiter scope

-   [ ] No waiter account or role is included.
-   [ ] No waiter dashboard is included.
-   [ ] No waiter phone workflow is included.
-   [ ] The cashier is responsible for updating the Served/Delivered
    status.

------------------------------------------------------------------------

## 14. End-to-End Frontend Demo Scenario

Use this scenario to demonstrate the complete UI.

**Restaurant:** Demo Restaurant\
**Table:** Table 05\
**Customers:** Four friends sharing one table

1.  Open the owner dashboard.
2.  Show the restaurant profile, menu, and Table 05 QR preview.
3.  Open the customer menu for Table 05.
4.  Add two burgers and one coffee to the cart.
5.  Submit Order #001.
6.  Open the cashier dashboard and show Order #001 as Pending Approval.
7.  Cashier approves Order #001.
8.  Open the kitchen dashboard and show Order #001.
9.  Kitchen marks it Preparing, then Ready.
10. Return to the cashier dashboard.
11. Simulate the waiter verbally informing the cashier that the food has
    been delivered.
12. Cashier marks Order #001 as Served.
13. Return to the customer menu and submit Order #002 with one pizza and
    two juices.
14. Cashier approves Order #002.
15. Kitchen marks Order #002 Preparing and Ready.
16. Cashier marks Order #002 Served after simulated waiter confirmation.
17. Simulate the customers calling a waiter to ask for the bill. Do not
    use a website bill-request feature.
18. Cashier opens Table 05 and reviews both orders.
19. Cashier generates one combined bill.
20. Cashier records a simulated cash payment.
21. Show the receipt.
22. Cashier closes the dining session.
23. Table 05 becomes Available.
24. Show the completed session in order history.

**Expected result:** Two separate orders, one dining session, one
combined bill, one simulated payment, one receipt, and a table returned
to Available.

------------------------------------------------------------------------

## 15. Instructions for the AI Coding Assistant

Treat this document as the source of truth for the frontend
implementation.

### Before coding

1.  Read this entire document.
2.  Summarize the product, roles, screens, and workflows.
3.  Confirm that the project is frontend-only.
4.  Identify any unclear requirements.
5.  Propose a frontend implementation plan and page/component breakdown.
6.  Wait for approval before starting implementation.

### While coding

1.  Build frontend screens only.
2.  Use mock data and frontend state.
3.  Do not create backend services, APIs, database schemas, or
    server-side code.
4.  Do not implement real authentication, security, authorization, or
    server-side sessions.
5.  Do not add a waiter role or waiter dashboard.
6.  Do not add customer bill requests or online payments.
7.  Keep all interactions demonstrable in the frontend.
8.  Do not add excluded advanced POS features.
9.  Build in small phases and keep the application runnable.
10. Do not invent major business rules. Ask when requirements are
    unclear.

### Suggested frontend implementation phases

**Phase 1 --- UI foundation** - Main layout and navigation. - Shared
visual components. - Mock data structure. - Responsive styles.

**Phase 2 --- Owner screens** - Restaurant profile. - Menu categories
and items. - Tables and QR previews. - Staff list.

**Phase 3 --- Customer ordering** - Mobile menu. - Item details. -
Cart. - Order submission and confirmation.

**Phase 4 --- Cashier screens** - Incoming orders. - Approve/reject/edit
interactions. - Active tables. - Mark as Served. - Combined bill,
simulated payment, and receipt. - Close dining session.

**Phase 5 --- Kitchen screens** - Accepted orders. - Preparing and Ready
status actions.

**Phase 6 --- Demo integration and review** - Connect the screens using
shared frontend mock state. - Test the complete demo scenario. - Check
responsive layouts and role-specific navigation. - Confirm that no
backend functionality has been added.

------------------------------------------------------------------------

## 16. Explicitly Deferred to Future Versions

These are possible future features, not Version 1.1 requirements:

-   Customer bill-request button.
-   Customer waiter/service request.
-   Online payment.
-   Bill splitting.
-   Waiter role and waiter dashboard, if a restaurant later needs it.
-   Inventory and stock management.
-   Multiple branches.
-   Advanced reports and accounting.
-   Reservations and delivery integrations.
-   Real backend, database, authentication, authorization, security, and
    persistent sessions.

Do not implement deferred features unless the project owner requests
them in a later version.

------------------------------------------------------------------------

## 17. Final Scope Reminder

**Build a frontend demonstration of a multi-restaurant QR ordering and
basic restaurant-management interface.**

The customer only browses the menu and places orders. The cashier
approves orders, manages tables, marks food Served after the waiter
verbally confirms delivery, handles the bill and simulated cash payment,
and closes the table. Kitchen staff update food preparation status.

There is no waiter role in this version. There is no customer
bill-request feature. There is no online payment. There is no backend of
any kind.

The priority is to create complete, clear, usable frontend screens that
demonstrate the agreed restaurant workflow.
