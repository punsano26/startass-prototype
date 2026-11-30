# Address Management Architecture (`pages/addresses.html` & `AddressFormModal`)

Reference specification for the Startass Auction prototype shipping address management system, covering Hybrid Placement, the 6-field `AddressFormModal`, `localStorage` persistence, and Mobile/Tablet responsive guardrails.

---

## 1. Hybrid Placement Architecture

Because users manage multiple shipping addresses (`บ้าน` and `ที่ทำงาน`), address management uses a **dedicated page** paired with **3 integrated entry points**:

1. **Dedicated Page (`pages/addresses.html`)**:
   - Full CRUD address book (`#addressesPageContainer`, `#addressesGrid`) with category filter tabs (`ทั้งหมด`, `บ้าน`, `ที่ทำงาน`), search input (`#addressSearchInput`), default-address badge (`ค่าเริ่มต้น`), and `+ เพิ่มที่อยู่ใหม่` CTA.
2. **Navbar Profile Dropdown (`components/layouts/Navbar.js` & `Navbar.html`)**:
   - Menu item **`ที่อยู่จัดส่งของฉัน (My Addresses)`** linking to `addresses.html`.
   - `detectPageContext()` maps `addresses.html` to `activePage = 'profile'`, `showSearch = false`, `showBackBtn = true`.
3. **My Profile Page (`pages/MyProfileDetails.html`)**:
   - Wraps `#myProfileBankCard` and `#myProfileAddressCard` inside `.profile-account-cards-grid` (2-column desktop grid; stacks to `1fr` at `<= 1024px`).
   - Displays the default shipping address summary (`renderProfileDefaultAddress()`) and a `จัดการที่อยู่` link to `addresses.html`, plus `.profile-address-pill` in `.profile-meta-pills`.
4. **Payment Checkout Page (`pages/Payment.html`)**:
   - Hosts `#paymentShippingAddressCard` above the PromptPay QR card inside `.payment-main-col`.
   - Supports inline switching via `#paymentAddressSelectorList` (`togglePaymentAddressPicker()`), adding a new address directly via `openAddressFormModal(null, { onSaveRefreshPayment: true })`, and jumping to `addresses.html`.

---

## 2. 6-Field Form Standard (`AddressFormModal`)

Built as a decoupled modal component in `components/modals/AddressFormModal.html` and `components/modals/AddressFormModal.js` (mirroring `ManageBankModal`), including a real-time **Live Address Preview Card** (`#addressPreviewCard`) and the exact 6 fields:

| # | Field | Control / ID | Rules & Behavior |
| :-: | :--- | :--- | :--- |
| **1** | **ชื่อ-นามสกุล** | Text input (`#addrFullName`) | Required; defaults to user's profile `fullName` when adding new |
| **2** | **เบอร์โทร** | Tel input (`#addrPhone`) | Required; 9–10 digits; auto-formatted via `formatThaiPhoneInput()` (`0XX-XXX-XXXX` / `02-XXX-XXXX`) |
| **3** | **ที่อยู่ (จังหวัด อำเภอ ตำบล รหัสไปรษณีย์)** | Cascading selects (`#addrProvince`, `#addrDistrict`, `#addrSubdistrict`) + `#addrPostalCode` | Required; driven by `THAI_LOCATIONS` with auto-filled 5-digit postal code; selecting `อื่นๆ` (`__custom__`) reveals manual text inputs (`#addrCustomLocationGroup`) |
| **4** | **บ้านเลขที่ ซอย หมู่ ถนน แขวง** | Single combined `<textarea>` (`#addrStreetDetail`) | Required; **must remain a single combined textarea** (do not split into 5 separate sub-inputs) |
| **5** | **จุดสังเกต** | Text input (`#addrLandmark`) | **Optional**; labeled `(ไม่บังคับ)` |
| **6** | **ที่ทำงาน หรือ บ้าน** | Segmented toggle cards (`#addrTypeBtnHome`, `#addrTypeBtnWork` -> `#addrType`) | Required; `'home' \| 'work'` |

- Includes `#addrIsDefault` checkbox (`ตั้งเป็นที่อยู่จัดส่งเริ่มต้น`).

---

## 3. State & Persistence Invariants (`js/main.js`)

- **Storage Key**: `startass_user_addresses` (seeded with `DEFAULT_USER_ADDRESSES` on first load when missing).
- **Default Address Invariant**: Whenever `loadUserAddresses()` is non-empty, at least one entry must have `isDefault: true`. Deleting the active default automatically promotes the first remaining address in `deleteUserAddress(id)`.
- **Cross-View Sync**: Saving, setting default, or deleting calls `renderAddressesList()`, `renderProfileDefaultAddress()`, and `renderPaymentShippingAddress()` so all open DOM containers stay consistent.

---

## 4. Mobile & Tablet Responsive Guardrails (`css/style.css`)

- **3-Tab Filter Strip on Mobile (`<= 768px`)**:
  - Use `display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px;` on `.address-filter-tabs` instead of `overflow-x: auto; flex-wrap: nowrap;`. This guarantees all 3 tabs (`ทั้งหมด`, `บ้าน`, `ที่ทำงาน`) fit cleanly inside `375px` viewports with zero right-edge clipping and no horizontal scrollbar.
- **Dark Theme Modal Scrollbar**:
  - Always style scrollable modal bodies (`.address-modal-body`) with `scrollbar-width: thin; scrollbar-color: rgba(245, 158, 11, 0.35) rgba(255, 255, 255, 0.04);` and matching `::-webkit-scrollbar` rules so native light scrollbars do not clash with the dark theme.
- **Breakpoints & Touch Safety**:
  - `<= 1024px`: `.profile-account-cards-grid` stacks to `1fr`.
  - `<= 900px`: `.address-cards-grid` stacks to `1fr`.
  - `<= 768px`: Form grids (`.address-form-grid-2col`, `.address-location-grid`, `.address-custom-location-grid`) collapse to `1fr`; `.address-input`, `.address-textarea`, `.address-search-input` use `font-size: 16px` to prevent iOS Safari focus zoom; action buttons maintain `min-height: 44px`.
  - `<= 480px`: Modal footer buttons stack with `flex-direction: column-reverse` at full width.
