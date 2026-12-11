# Restaurant QR Ordering & Basic POS

## Product Requirements Document (PRD) --- Version 1.0

**Document purpose:** Define the product scope, users, features,
workflows, and business rules for an AI coding assistant to build the
first version of this application.

**Project type:** Open-source, multi-restaurant web platform\
**Version:** 1.0 (MVP)\
**Status:** Functional requirements agreed; technical architecture
intentionally out of scope.

------------------------------------------------------------------------

## 1. Product Overview

Build a web platform that allows multiple restaurants, eateries, and
pubs to register and manage their own restaurant operations.

Each restaurant can create its profile, upload its logo, manage its
menu, create dining tables, and generate a unique QR code for each
table.

Customers do not need an account. They scan the QR code on their table,
browse the restaurant menu, and submit food orders. The cashier reviews
and approves each order. Approved orders are sent to the kitchen.
Kitchen staff prepare the food and mark it as ready. A waiter delivers
it to the table.

Customers may submit multiple orders during one visit. When they are
ready to pay, they request the bill. The cashier reviews all orders in
that table's active dining session, records payment, issues a receipt,
and closes the session. The table then becomes available for the next
customers.

### 1.1 Product goals

1.  Make it easy for a restaurant to register and configure its own
    workspace.
2.  Let customers order food by scanning a table QR code.
3.  Give cashiers a clear way to approve orders and manage tables.
4.  Give kitchen staff a simple screen for preparing orders.
5.  Give waiters a simple screen for delivering ready orders.
6.  Calculate one final bill for all orders in a dining session.
7.  Keep each restaurant's data and operations separate from other
    restaurants.

### 1.2 Product principles

-   Keep the first version simple and practical.
-   Do not attempt to replace a full accounting, inventory, or
    enterprise POS system.
-   Make each staff screen focused on that staff member's
    responsibilities.
-   Make order, table, dining-session, and payment statuses clear.
-   Do not require customers to register or log in.
-   Support multiple orders from the same table during one dining
    session.

------------------------------------------------------------------------

## 2. Scope

### 2.1 Included in Version 1.0

-   Restaurant registration and login
-   Restaurant profile and logo
-   Menu categories and menu items
-   Table management
-   QR code generation for tables
-   Staff accounts and role permissions
-   Customer QR menu and cart
-   Customer order submission
-   Multiple orders in one dining session
-   Cashier order approval and rejection
-   Kitchen order management
-   Waiter delivery management
-   Order and table notifications
-   Bill calculation
-   Cash payment recording
-   Receipt generation
-   Dining-session closing and table release
-   Basic daily order and revenue summaries

### 2.2 Not included in Version 1.0

Do not build these features unless they are explicitly approved as a
later requirement:

-   Inventory or ingredient stock management
-   Supplier and purchase management
-   Payroll, salaries, or staff attendance
-   Full accounting or bookkeeping
-   Loyalty points or customer membership
-   Advanced coupons, promotions, or discount campaigns
-   Multiple restaurant branches under one owner
-   Delivery marketplace or delivery-driver integration
-   Online payment gateway integration
-   Advanced analytics and forecasting
-   Advanced reservation or table-booking system
-   Customer accounts and customer profiles
-   Automatic tax filing or accounting exports

The application should not pretend to provide these features.

------------------------------------------------------------------------

## 3. User Roles and Permissions

There are five user types. Customers do not need an account.

### 3.1 Platform Administrator

Manages the overall platform.

Responsibilities: - View and manage registered restaurant accounts. -
Disable or reactivate a restaurant account when necessary. - View basic
platform-level information. - Help manage platform-wide issues.

The platform administrator must not casually access or change restaurant
operational data. Any platform-level access to restaurant data should be
limited to a legitimate administrative need.

### 3.2 Restaurant Owner

Manages one restaurant workspace.

Responsibilities: - Manage restaurant name, logo, address, and contact
details. - Manage menu categories and menu items. - Manage tables and
their QR codes. - Create, edit, deactivate, and manage staff accounts. -
View restaurant orders and basic reports. - Configure basic restaurant
settings such as currency and optional service charge or tax settings.

The owner has access to the restaurant's management features.

### 3.3 Cashier

Controls order approval, table operations, and payment.

Responsibilities: - View incoming customer orders. - Review, accept, or
reject pending orders. - View active tables and dining sessions. - Track
order preparation and serving progress. - View the complete order
history for a dining session. - Respond to bill requests. - Generate the
final bill. - Record payment. - Generate or print a receipt. - Close a
dining session after payment is complete.

### 3.4 Kitchen Staff

Handles food preparation.

Responsibilities: - View orders approved by the cashier. - View food
names, quantities, and customer instructions. - Mark an order as
preparing. - Mark an order as ready for pickup.

Kitchen staff should not need access to payment amounts, revenue
reports, or restaurant account settings.

### 3.5 Waiter

Handles food delivery.

Responsibilities: - View orders marked ready by the kitchen. - See the
table number and order details. - Mark an order as served after
delivering it. - View tables that need assistance.

Waiters should not approve customer orders, record payments, or close
dining sessions.

### 3.6 Customer

Uses the public restaurant menu without creating an account.

Responsibilities: - Scan the table QR code. - Browse the menu. - View
item details and prices. - Add items to a cart. - Add optional
preparation instructions. - Submit an order. - View the status of
submitted orders. - Submit additional orders during the same dining
session. - Request the bill.

------------------------------------------------------------------------

## 4. Core Concepts

These concepts must remain separate throughout the product.

### 4.1 Restaurant

A restaurant is a workspace registered on the platform. It owns its own
profile, menu, tables, staff, orders, dining sessions, payments, and
reports.

**Data separation rule:** One restaurant must never see or manage
another restaurant's private information or operational records.

### 4.2 Table

A table represents a physical dining table in a restaurant.

Each table has: - A unique table number or name within its restaurant. -
An active or inactive configuration. - A QR code that opens the correct
restaurant menu and identifies that table. - A current availability
state.

A table can be used by many customers over time, but it should have no
more than one active dining session at a time.

### 4.3 Dining Session

A dining session represents one group's visit to one table.

A dining session: - Starts when a customer begins ordering at an
available table, according to the restaurant's configured process. -
Belongs to one restaurant and one table. - Can contain multiple
orders. - Remains active while the customers are dining. - Ends only
after the bill is fully paid and the cashier closes it.

**Important:** A dining session is not the same as an order. One dining
session can contain many separate orders.

### 4.4 Order

An order represents one submission of food requests by a customer or
group at a table.

For example, a customer may submit an initial order and later submit
another order. These must be two separate orders linked to the same
active dining session.

Each order contains: - Order number or reference. - Restaurant and
table. - Dining session. - Submission time. - Items, quantities, and
prices at the time of ordering. - Optional item instructions. - Order
status. - Rejection or cancellation reason, when applicable.

### 4.5 Payment

A payment records money received for a dining session's bill.

For Version 1.0: - Payment is handled by the cashier. - The cashier
records the payment method and amount received. - Cash payment is
supported. - Online payment gateway integration is not included. - Bill
splitting is not included in the initial version.

### 4.6 Receipt

A receipt summarizes the settled bill and payment. It should show the
restaurant details, receipt reference, table, date/time, ordered items,
quantities, prices, totals, and payment information.

------------------------------------------------------------------------

## 5. Restaurant Registration and Setup

### 5.1 Registration

A restaurant owner must be able to: 1. Create an owner account. 2.
Register a restaurant. 3. Enter the restaurant name and basic
information. 4. Upload a restaurant logo. 5. Access the restaurant
dashboard.

The platform must prevent one restaurant's private workspace from being
exposed to another restaurant.

### 5.2 Restaurant Profile

The owner can manage: - Restaurant name - Logo - Address - Contact
number - Short description (optional) - Currency - Opening hours
(informational in Version 1.0) - Optional tax or service-charge settings

### 5.3 Menu Management

The owner can: - Create, edit, reorder, and deactivate menu
categories. - Add, edit, and deactivate menu items. - Set item name,
description, price, and image. - Assign an item to a category. - Mark an
item as available or unavailable.

Unavailable items must not be orderable by customers. Existing order
records must retain the item name and price that applied when the order
was submitted.

### 5.4 Table Management

The owner can: - Create a table. - Set its table number or name. - Edit
table details. - Deactivate a table when it is not in use. - View the
table's current state. - Generate and download or print its QR code.

A table with an active dining session must not be deleted or deactivated
in a way that breaks the active session.

### 5.5 QR Codes

Each table QR code must identify: - The restaurant. - The specific
table.

When scanned, the QR code opens that restaurant's public menu and
identifies the correct table.

The QR code must not expose private staff or management pages.

------------------------------------------------------------------------

## 6. Customer Ordering Requirements

### 6.1 Open the Menu

When a customer scans a table QR code: 1. Open the correct restaurant's
customer menu. 2. Display the restaurant name and logo. 3. Identify the
table. 4. Display available menu categories and items. 5. Do not ask the
customer to create an account.

If the table is inactive, or its previous dining session has been
closed, the customer must not be able to submit an order into the old
session.

### 6.2 Browse Menu

Customers can: - Browse categories. - View item names, images,
descriptions, and prices. - See whether an item is available. - Select
an item and quantity.

### 6.3 Cart

Customers can: - Add items. - Change quantities. - Remove items. -
Review item prices and the cart subtotal. - Add optional instructions
for individual items. - Review the order before submitting.

The cart must clearly identify the table.

### 6.4 Submit Order

When a customer submits an order: 1. Create a new order under the
table's active dining session. 2. Save the item names, quantities,
instructions, and prices at submission time. 3. Set the order status to
**Pending Approval**. 4. Notify the cashier. 5. Show the customer that
the order was submitted and is waiting for approval.

Do not send an unapproved order to the kitchen.

### 6.5 Multiple Orders at One Table

Customers must be able to submit more than one order during the same
dining session.

Example: - Order #001: two burgers and one coffee. - Order #002: one
pizza and two juices. - Order #003: one serving of fries.

All three orders belong to the same dining session and are included in
its final bill.

A new order must not automatically create a new dining session if the
table already has an active session.

### 6.6 Customer Order Tracking

Customers should be able to see the status of their submitted orders,
including: - Pending Approval - Accepted - Preparing - Ready - Served -
Rejected or Cancelled, where applicable

The customer should not see staff-only controls or other tables' orders.

### 6.7 Request Bill

Customers can request the bill from the customer interface.

When requested: - Notify the cashier. - Show the cashier which table
requested the bill. - Do not automatically close the dining session. -
Do not automatically mark orders as paid.

The cashier remains responsible for checking and settling the bill.

------------------------------------------------------------------------

## 7. Cashier Requirements

The cashier is the main controller of order approval and payment.

### 7.1 Incoming Orders

The cashier dashboard must show new orders clearly.

For each pending order, show: - Order reference. - Table number. -
Submission time. - Food items and quantities. - Customer instructions. -
Order subtotal. - Actions to accept or reject.

The cashier should be able to identify new orders without refreshing the
page manually.

### 7.2 Approve or Reject

The cashier can: - Accept a pending order. - Reject a pending order. -
Provide a rejection reason.

When accepted: - Change the order status to **Accepted**. - Make the
order visible to the kitchen. - Notify the kitchen.

When rejected: - Change the order status to **Rejected**. - Store the
reason when provided. - Inform the customer. - Do not send the order to
the kitchen.

### 7.3 Edit an Order Before Approval

The cashier may edit a pending order before approving it.

Allowed edits: - Change item quantity. - Remove an item. - Adjust the
order contents when necessary.

Rules: - The cashier must review the updated total. - The system must
retain a record that the cashier changed the order. - The customer must
be informed of the change before the order proceeds, where practical. -
Once an order is accepted and sent to the kitchen, the cashier must not
silently change its contents. Any later correction should be handled
through a clearly recorded cancellation or adjustment process.

### 7.4 Active Tables

The cashier dashboard must show tables and their current states.

The cashier can open a table to view: - Table number. - Dining-session
reference. - Session start time. - All orders in the session. - Each
order's status. - Bill-request state. - Current session total. - Payment
state.

### 7.5 Bill Management

When a customer requests the bill, the cashier can open the active
dining session and review all its orders.

The bill should include all billable orders in that session, not just
the latest order.

The cashier must be able to: - Review all items and quantities. - Review
each order's status. - See the subtotal. - See any configured tax or
service charge. - See the final total. - Generate the bill.

The system must prevent the cashier from accidentally treating an unpaid
or rejected order as a paid order.

### 7.6 Payment

For Version 1.0: - The cashier receives payment at the restaurant. -
Cash is supported. - The cashier records the amount received and payment
method. - The system records the payment time and responsible cashier. -
The bill must not be considered settled until the recorded payment
covers the amount due.

If the customer pays more than the amount due in cash, show the change
due.

Do not include online payment gateway integration in Version 1.0.

### 7.7 Receipt

After successful payment, the cashier can generate a receipt.

The receipt should contain: - Restaurant name and logo. - Restaurant
contact information, if provided. - Receipt reference. - Table number. -
Dining-session reference. - Date and time. - Ordered items and
quantities. - Item prices and line totals. - Subtotal. - Tax or service
charge, if configured. - Final total. - Payment method. - Amount
received. - Change, if applicable.

### 7.8 Close Dining Session

The cashier can close a dining session only when: - The bill has been
fully paid. - There are no unresolved pending orders. - There are no
orders still being prepared or waiting to be served. - Any required
payment and receipt records have been saved.

When the session is closed: - Mark the dining session as closed. -
Release the table and make it available. - Prevent new orders from being
added to the closed session. - Preserve the session, order, and payment
history for reports and later review.

If the cashier attempts to close a session with unfinished orders or
unpaid amounts, show a clear warning and prevent accidental closure.

------------------------------------------------------------------------

## 8. Kitchen Requirements

### 8.1 Incoming Kitchen Orders

The kitchen dashboard displays only orders accepted by the cashier.

For each order, show: - Order reference. - Table number. - Time
accepted. - Food names. - Quantities. - Customer instructions.

### 8.2 Preparation Status

Kitchen staff can: 1. View an accepted order. 2. Mark it as
**Preparing**. 3. Mark it as **Ready** when all items in that order are
ready.

When marked Ready: - Update the order status. - Notify the waiter
dashboard. - Make the order clearly visible in the waiter's
ready-to-deliver list.

Kitchen staff must not mark an order as paid or close a table.

------------------------------------------------------------------------

## 9. Waiter Requirements

### 9.1 Ready Orders

The waiter dashboard displays orders marked Ready by the kitchen.

For each order, show: - Order reference. - Table number. - Food items
and quantities. - Time marked ready.

### 9.2 Delivery

After delivering the food, the waiter marks the order as **Served**.

The system then: - Updates the order status. - Records the delivery
status change. - Makes the updated status visible to the cashier and
customer.

A waiter must not mark an order Served before the kitchen has marked it
Ready.

------------------------------------------------------------------------

## 10. Order Statuses

Order status and payment status are separate concepts.

### 10.1 Order Status Definitions

  -----------------------------------------------------------------------
  Status                  Meaning                 Who changes it
  ----------------------- ----------------------- -----------------------
  Pending Approval        Customer submitted the  System
                          order; cashier has not  
                          decided                 

  Accepted                Cashier approved the    Cashier
                          order                   

  Preparing               Kitchen started         Kitchen
                          preparing the order     

  Ready                   All items in the order  Kitchen
                          are ready for delivery  

  Served                  Waiter delivered the    Waiter
                          order                   

  Rejected                Cashier rejected the    Cashier
                          pending order           

  Cancelled               Order was cancelled     Authorized staff
                          through an authorized   
                          process                 
  -----------------------------------------------------------------------

Normal order progression:

**Pending Approval → Accepted → Preparing → Ready → Served**

Alternative progression:

**Pending Approval → Rejected**

Cancellation must be recorded and must not erase the original order
history.

### 10.2 Payment Status Definitions

Payment status is separate from order status.

Suggested payment states: - Unpaid - Partially Paid (only if partial
payments are later enabled) - Paid - Refunded (only if refund handling
is later introduced)

For Version 1.0, use **Unpaid** and **Paid** unless a specific approved
requirement needs another state.

An order can be Served while its dining session is still Unpaid.

------------------------------------------------------------------------

## 11. Table and Dining-Session Statuses

### 11.1 Table Statuses

  Status             Meaning
  ------------------ -------------------------------------
  Available          No active dining session
  Occupied           An active dining session exists
  Awaiting Payment   The customer has requested the bill

The table becomes Available only after the cashier successfully closes
its dining session.

### 11.2 Dining-Session Statuses

  Status             Meaning
  ------------------ --------------------------------------------------------
  Active             Customers are using the table; orders may be submitted
  Awaiting Payment   Customer has requested the bill
  Closed             Payment is complete and cashier has closed the session

A dining session must have a clear start and end. A table cannot have
two active dining sessions at the same time.

------------------------------------------------------------------------

## 12. Basic Reports

Version 1.0 includes only simple operational summaries.

The restaurant owner and authorized cashier should be able to view: -
Number of orders for a selected day. - Number of completed dining
sessions. - Total recorded revenue for a selected day. - Basic order
history. - Basic payment history.

Revenue summaries must be based on recorded successful payments, not
merely on submitted orders.

Do not describe gross order value as collected revenue.

------------------------------------------------------------------------

## 13. Notifications

The system should provide timely notifications for important events.

  Event                        Notify
  ---------------------------- ----------------------
  Customer submits an order    Cashier
  Cashier accepts an order     Kitchen and customer
  Cashier rejects an order     Customer
  Kitchen marks order Ready    Waiter and cashier
  Waiter marks order Served    Cashier and customer
  Customer requests the bill   Cashier

Notifications should make the restaurant workflow clear. A notification
does not replace the saved order status; staff must still be able to see
current orders in their dashboards.

------------------------------------------------------------------------

## 14. Business Rules

These rules are mandatory for Version 1.0.

1.  Each restaurant has its own isolated workspace and data.
2.  A customer does not need an account to browse the menu or submit an
    order.
3.  A QR code identifies both the restaurant and the table.
4.  A table can have only one active dining session at a time.
5.  One dining session can contain multiple orders.
6.  A new customer order at an occupied table belongs to that table's
    active dining session.
7.  Every customer order starts as Pending Approval.
8.  Only cashier-approved orders are sent to the kitchen.
9.  Kitchen staff control Preparing and Ready statuses.
10. Waiters control the Served status.
11. Order status and payment status must be separate.
12. A served order is not automatically paid.
13. The final bill includes all billable orders in the dining session.
14. The cashier records payment.
15. The cashier cannot close a session while money is still due.
16. The cashier cannot close a session while orders are pending,
    preparing, or waiting to be served.
17. A closed session cannot accept additional orders.
18. Closing a session makes the table available for a new session.
19. Historical orders and receipts must remain available after a session
    closes.
20. Prices and item details in an existing order must not change when
    the owner later edits the menu.
21. Deactivating a menu item prevents new orders but does not remove it
    from historical orders.
22. Bill splitting is not supported in Version 1.0.
23. Online payment gateways are not supported in Version 1.0.
24. Staff must only access features allowed by their role.

------------------------------------------------------------------------

## 15. Important Edge Cases

The application must handle these situations clearly.

### 15.1 Customer submits another order

If the table has an active dining session, create a new order inside
that session. Do not create a second active session.

### 15.2 Customer scans a QR code after the session is closed

Do not attach the order to the old session. The customer must be guided
through the restaurant's new-session process. The old session must
remain closed.

### 15.3 Customer submits an order while an item becomes unavailable

Recheck item availability when the order is submitted and when the
cashier reviews it. Do not silently accept an unavailable item.

### 15.4 Cashier rejects an order

Keep the rejected order in the history. Show the customer the rejection
status and reason if one was entered.

### 15.5 Kitchen has not finished an order

The cashier must not accidentally close the dining session while the
order is Preparing or Ready but not Served.

### 15.6 Customer requests the bill too early

The cashier can review the session, but the system must warn if there
are pending, preparing, or undelivered orders.

### 15.7 Cashier attempts to close an unpaid session

Prevent closure and show the outstanding amount.

### 15.8 Cashier receives more money than the bill

Calculate and display the change due.

### 15.9 Menu price changes during an active session

Existing order lines keep their original recorded prices. New orders use
the current menu price at the time they are submitted.

### 15.10 Table is deactivated while occupied

Do not allow deactivation to break or erase an active dining session.
The owner must resolve the active session first.

------------------------------------------------------------------------

## 16. User Interface Expectations

Keep the interface simple and easy to learn.

### 16.1 Owner Dashboard

Suggested navigation: - Overview - Menu - Categories - Tables and QR
Codes - Staff - Order History - Reports - Restaurant Settings

### 16.2 Cashier Dashboard

Suggested navigation: - Overview - Incoming Orders - Active Tables -
Bill Requests - Payment and Receipts - Order History

The cashier overview should highlight: - New pending orders. - Occupied
tables. - Tables awaiting payment. - Orders waiting for service.

### 16.3 Kitchen Dashboard

Keep the kitchen screen focused: - Accepted orders waiting to be
prepared. - Orders currently being prepared. - Ready orders awaiting
pickup.

Use large, readable order cards and clear status actions.

### 16.4 Waiter Dashboard

Keep the waiter screen focused: - Ready orders. - Table number. - Order
details. - Mark as Served action.

### 16.5 Customer Menu

The customer interface should be mobile-friendly because most customers
will use a phone to scan the QR code.

It should clearly display: - Restaurant branding. - Table number. - Menu
categories. - Food images and descriptions. - Prices. - Cart. - Order
confirmation. - Order status. - Request Bill action.

------------------------------------------------------------------------

## 17. Acceptance Criteria

Version 1.0 is ready for its first release when all of the following
scenarios work.

### Restaurant setup

-   [ ] An owner can register and create a restaurant.
-   [ ] The owner can upload a restaurant logo.
-   [ ] The owner can create categories and menu items.
-   [ ] The owner can create tables and generate QR codes.
-   [ ] The owner can create staff accounts with the correct roles.

### Customer ordering

-   [ ] A customer can scan a table QR code and open the correct
    restaurant menu.
-   [ ] The menu identifies the correct table.
-   [ ] A customer can add items to a cart and submit an order without
    registering.
-   [ ] The cashier receives the pending order.
-   [ ] The customer can see the order status.
-   [ ] A customer can submit multiple orders in one active dining
    session.

### Order operations

-   [ ] The cashier can accept or reject a pending order.
-   [ ] Only accepted orders appear in the kitchen dashboard.
-   [ ] The kitchen can mark an order Preparing and Ready.
-   [ ] The waiter can see Ready orders.
-   [ ] The waiter can mark an order Served.
-   [ ] The cashier and customer can see updated order statuses.

### Billing and closing

-   [ ] The customer can request the bill.
-   [ ] The cashier can view every order in the dining session.
-   [ ] The system calculates the correct combined total.
-   [ ] The cashier can record cash payment.
-   [ ] The system calculates change when necessary.
-   [ ] The system can generate a receipt.
-   [ ] The cashier cannot close an unpaid session.
-   [ ] The cashier cannot close a session with unfinished orders.
-   [ ] After successful payment and closure, the table becomes
    available.
-   [ ] The old session and its records remain available in history.

### Permissions and data separation

-   [ ] Each restaurant can access only its own restaurant data.
-   [ ] Kitchen staff cannot access payment or owner settings.
-   [ ] Waiters cannot approve orders or record payments.
-   [ ] Cashiers cannot access owner-only settings unless explicitly
    permitted.
-   [ ] Customers cannot access staff dashboards or other tables'
    orders.

------------------------------------------------------------------------

## 18. Suggested End-to-End Test Scenario

Use this scenario to test the main workflow.

**Restaurant:** Demo Restaurant\
**Table:** Table 05\
**Customers:** Four friends sharing one table

1.  Owner creates Demo Restaurant.
2.  Owner adds Burgers, Pizza, Drinks, and Sides categories.
3.  Owner adds menu items and prices.
4.  Owner creates Table 05 and generates its QR code.
5.  Four friends sit at Table 05.
6.  One or more customers scan the QR code and place Order #001.
7.  Cashier receives Order #001 and accepts it.
8.  Kitchen sees Order #001, marks it Preparing, then Ready.
9.  Waiter sees Order #001 and delivers it to Table 05.
10. Customer places Order #002 during the same visit.
11. Cashier accepts Order #002.
12. Kitchen prepares Order #002 and marks it Ready.
13. Waiter delivers Order #002.
14. Customers request the bill.
15. Cashier opens Table 05 and sees both orders.
16. Cashier generates one combined bill.
17. Customers pay the full amount in cash.
18. Cashier records the payment and generates a receipt.
19. Cashier closes the dining session.
20. Table 05 becomes Available.
21. The system preserves the completed session, orders, payment, and
    receipt in history.

**Expected result:** Two separate orders, one dining session, one
combined bill, one recorded payment, and a table ready for the next
customers.

------------------------------------------------------------------------

## 19. Instructions for the AI Coding Assistant

Use this document as the product requirements source of truth.

Before implementing features:

1.  Read this entire document.
2.  Summarize the product, user roles, core concepts, and complete
    workflow.
3.  Identify unclear or conflicting requirements. Do not invent business
    rules silently.
4.  Propose a feature breakdown and implementation phases.
5.  Keep Version 1.0 within the defined scope.
6.  Do not add advanced POS features that are explicitly excluded.
7.  Keep customer, cashier, kitchen, waiter, owner, and platform
    administrator experiences separate.
8.  Preserve the distinction between a table, a dining session, an
    order, a bill, and a payment.
9.  Preserve order history and payment records.
10. Enforce the business rules and acceptance criteria in this document.
11. If a requirement needs a product decision, ask before making a major
    assumption.
12. Do not begin by building every feature at once. Establish the
    application structure and implement the product in small, testable
    phases.

### Suggested implementation order

**Phase 1 --- Restaurant foundation** - Registration and login -
Restaurant workspace and profile - Roles and permissions - Menu and
categories - Tables and QR codes

**Phase 2 --- Ordering** - Customer menu - Cart and order submission -
Dining sessions - Cashier order approval and rejection - Customer order
tracking

**Phase 3 --- Restaurant operations** - Kitchen dashboard - Waiter
dashboard - Order status updates - Notifications - Active table
management

**Phase 4 --- Billing** - Bill requests - Combined session bill - Cash
payment recording - Receipts - Session closing

**Phase 5 --- Basic reporting and testing** - Daily summaries - Order
and payment history - End-to-end workflow testing - Role and
data-separation testing

------------------------------------------------------------------------

## 20. Out of Scope for This Document

This document defines product behavior and functional requirements. It
does not select or prescribe:

-   Programming languages
-   Frontend or backend frameworks
-   Database technology
-   Hosting or deployment providers
-   API design
-   Authentication implementation details
-   Real-time communication technology
-   Software architecture or folder structure

Those decisions should be made separately after the requirements have
been reviewed and accepted.
