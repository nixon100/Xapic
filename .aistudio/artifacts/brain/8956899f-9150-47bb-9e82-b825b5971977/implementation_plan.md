# Implementation Plan: Comprehensive Multi-Step Product Creation & Edit Wizard

Build a step-by-step wizard in the Partner / Admin portal to capture and edit all product page specifications (Garment Highlights, In The Box, General Details, Fabric & Care, Manufacturing & Compliance, Pricing & Colors), complete with a 1-click Tiruppur Mill presets button and persistence across both new and existing catalog products.

## User Requirements & Clarifications
- **Step-by-Step Multi-Step Wizard**: Organize product creation and editing into guided steps rather than a single overwhelming form.
- **1-Click Tiruppur Mill Presets**: One-click button that populates all standard Tiruppur textile specifications (100% Combed Cotton, 220 GSM, Enzyme Bio-Washed, Factory Address, Wash Care, Standard Highlights).
- **Both New & Existing Products**: Full support for editing all detailed attributes on existing catalog items as well as new items.
- **Full Parity with Customer Product Page**: Every field shown in the customer modal (`XapicProductModal.tsx`) and screenshots (In The Box, General Details, Fabric & Care, Compliance, Highlights, Colors, Pricing, Tags) is configurable.

---

## Architecture & Data Flow

```
[Admin/Partner Catalog] 
       │
       ▼ (Clicks "+ Add New Product" or "Edit Product")
[Comprehensive Multi-Step Wizard Modal]
  ├── Step 1: Basics, Pricing & Media (Title, SKU, Category, Brand, Price, Cost, MRP, Images, Colors)
  ├── Step 2: Garment Highlights & Description (Bullet points list, Detailed description)
  ├── Step 3: In The Box & General Details (Sales Package, Pack Of, Fit, Neck, Sleeve, Pattern, Closure)
  ├── Step 4: Fabric & Care Specs (Fabric Composition, Fabric Weight GSM, Pre-Wash Condition, Care Guide)
  ├── Step 5: Manufacturing & Compliance (Country of Origin, Manufacturer, Packer, Net Quantity, Support)
  └── Step 6: Review & Finalize (Live card summary & instant preview)
       │
       ├─► [1-Click "Fill Tiruppur Mill Standards" Button]
       │
       ▼ (On Save)
[MongoDB / Backend API (/api/products)] & [Local State Sync]
       │
       ▼
[Customer Storefront Modal (XapicProductModal)] (Displays enriched specs live)
```

---

## Proposed Changes

### 1. Data Types & Interfaces (`src/types/index.ts`)
- Extend `VendorProduct` and `Product` to strictly support:
  - `brand?: string`
  - `longDescription?: string`
  - `highlights?: string[]`
  - `specs?: ProductSpecSection[]`
  - `colors?: ProductColor[]`
  - `fabricComposition?: string`
  - `fabricWeightGsm?: string | number`
  - `preWashCondition?: string`
  - `fabricCare?: string`
  - `salesPackage?: string`
  - `packOf?: string | number`
  - `idealFor?: string`
  - `fit?: string`
  - `neck?: string`
  - `sleeve?: string`
  - `pattern?: string`
  - `closure?: string`
  - `countryOfOrigin?: string`
  - `manufacturerAddress?: string`
  - `packerAddress?: string`
  - `netQuantity?: string`
  - `customerCare?: string`
  - Multi-image gallery (`images?: string[]`)

### 2. Multi-Step Wizard Component (`src/components/partner/AddEditProductModal.tsx`)
- Redesign into a multi-step wizard with visual step indicator (Steps 1 to 6):
  - **Step 1: Identity, Category & Pricing**:
    - Product Title, SKU, Gender/Category (Boys / Girls), Tag badge (e.g. 100% Organic, Bestseller).
    - Selling Price (₹), Original Price (₹), Cost Price (₹).
    - Primary Image URL + Additional Gallery Image URLs.
    - Color variations (Name & Hex color picker/swatches).
    - Size selection & per-size inventory stock matrix.
  - **Step 2: Highlights & Description**:
    - Dynamic bulleted highlights list (Add / Remove / Edit highlight items).
    - Short description and comprehensive story description.
  - **Step 3: In The Box & General Specifications**:
    - Sales package description (e.g. `1 N Organic Cotton Chino Shorts`).
    - Pack of (e.g. `1`, `2`, `3`).
    - Ideal For (e.g. `Boys / Unisex Kids`).
    - Fit type (e.g. `Regular / Comfort Fit`).
    - Neck style (e.g. `Round Neck / Ribbed Collar`).
    - Sleeve style (e.g. `Full Sleeve / Comfort Hem`).
    - Pattern & Closure (e.g. `Slip-on / Elastic`).
  - **Step 4: Fabric & Care Information**:
    - Fabric Composition (e.g. `Pure Combed Long-Staple Cotton`).
    - Fabric Weight / GSM (e.g. `220 GSM Heavyweight Durable Knit`).
    - Pre-Wash Condition (e.g. `Enzyme Bio-Washed (Anti-Shrink Guarantee)`).
    - Fabric Care instructions (wash temperature, detergent, ironing instructions).
  - **Step 5: Manufacturing & Compliance**:
    - Country of Origin (e.g. `India`).
    - Manufacturer (e.g. `XAPIC Apparels Private Limited, Unit #4, Avinashi Road, Tiruppur, Tamil Nadu - 641603`).
    - Packer (e.g. `XAPIC Logistics Center, Tiruppur SME Cluster Hub #XP-882`).
    - Net Quantity (e.g. `1 Piece`).
    - Customer Care email/phone.
  - **Step 6: Review & Publish**:
    - Form summary showing a mini-preview card of how it will render in the customer storefront.
- **1-Click "Fill Tiruppur Mill Presets" Button**:
  - Accessible from the header of the modal at any step.
  - Instant autofill of authentic Tiruppur textile specs without wiping existing title/price if entered.

### 3. Catalog Integration (`src/components/partner/ProductsCatalogTab.tsx`)
- Ensure all product attributes from existing products are passed cleanly into `AddEditProductModal` when clicking Edit.
- Ensure the newly created or edited product updates the catalog immediately and synchronizes with the customer view.

### 4. Customer Modal Consistency (`src/components/XapicProductModal.tsx`)
- Verify that custom specifications entered by the admin seamlessly override default fallback specs in the customer product view.

### 5. Backend & MongoDB Sync (`server/models.ts` & `server.ts`)
- Ensure all new nested spec fields in `ProductModel` and `ProductSchema` are preserved when saving via `/api/products`.

---

## Verification Plan
1. **Compilation & Linting**: Run `compile_applet` and `lint_applet` to verify zero TypeScript or syntax errors.
2. **Product Creation Test**:
   - Open Partner Portal -> Products tab -> Click "+ Add New Product".
   - Test the "Fill Tiruppur Mill Presets" button -> Verify fields populate across all steps.
   - Complete wizard steps 1 through 6 and click "Publish Product".
   - Verify product appears in catalog with full details.
3. **Product Edit Test**:
   - Click "Edit" on an existing product.
   - Verify all existing specs load into the wizard steps.
   - Modify specifications (e.g., Fabric Weight, Care, Highlights) and save.
   - Open the product in the customer storefront (`XapicProductModal`) and verify updated specs appear in the General Details, Fabric & Care, and Compliance sections.
