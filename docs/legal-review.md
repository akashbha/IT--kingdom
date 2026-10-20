# Legal Review & Promise Inventory

This document lists every sentence and statement in the IT Kingdom web application (specifically within Terms of Service, Privacy Policy, and customer booking/service disclosures) that makes a **warranty, timeline, or liability promise**, compiled for the business owner's explicit confirmation and legal review.

---

## 1. Terms of Service (`frontend/src/screens/TermsScreen.tsx`)

### A. Warranty & Component Coverage Promises
1. **Invoice-Governed Coverage:**
   > *"Component coverage for replaced parts and service labor is provided strictly as stated on your invoice."*
   - **Review note:** Confirms that IT Kingdom does not offer blanket verbal warranties; each job's invoice or warranty card dictates the exact coverage period and scope.
2. **Support Claim Procedure:**
   > *"To claim service support, the customer must present the original invoice or booking reference. Coverage applies to defects in the specific component replaced or workmanship directly related to the service performed."*
   - **Review note:** Sets the requirement for customer proof of purchase and defines valid claim scope.
3. **Coverage Exclusions:**
   > *"Coverage does not apply to: physical cracking or impact damage occurring post-delivery; secondary liquid spillage; electrical surges; or unauthorized repair attempts by third parties that break security tamper seals."*
   - **Review note:** Standard limitation of warranty against user-induced damage or third-party interference.
4. **Itemized Component Invoicing:**
   > *"Replaced components and service labor details are itemized on your official service receipt."*
   - **Review note:** Promise of transparent breakdown on completion receipts.

### B. Timelines & Inspection Promises
5. **Initial Diagnostics:**
   > *"We provide initial diagnostics for walk-in and pickup repairs across Bengaluru."*
   - **Review note:** Confirms diagnostic bench assessment is performed without charging upfront repair fees.
6. **Prior Customer Approval Before Commencing Work:**
   > *"No repair work or component replacement commences without explicit customer approval via SMS, WhatsApp, or phone."*
   - **Review note:** Operational promise that no chargeable work proceeds without customer sign-off on the quote.
7. **No Work / Declined Quote Terms:**
   > *"If a customer declines the repair estimate, the device is returned intact with zero inspection fees (nominal doorstep transit fees may apply outside standard coverage zones)."*
   - **Review note:** Owner should confirm if out-of-zone transit fee policy is in effect.
8. **Unclaimed Equipment Holding Period (60 Days):**
   > *"Repaired or diagnosed equipment must be collected within 60 days following completion notice. Devices remaining unclaimed after 60 calendar days despite repeated SMS, email, and phone contact will be moved to long-term storage and may incur reasonable storage fees or disposition in accordance with applicable state commercial laws."*
   - **Review note:** 60-day holding timeline before disposition/storage fees under local Karnataka commercial practice.

### C. Liability & Data Promises
9. **Customer Sole Responsibility for Backups:**
   > *"Customers are solely responsible for backing up all confidential, personal, and business data before submitting equipment. IT Kingdom cannot be held liable for pre-existing filesystem decay, corrupted bitlocker keys, or media degradation existing prior to intake."*
   - **Review note:** Essential liability shield against claims of data loss on pre-damaged storage drives.
10. **Storage Drive Handling Protocol:**
    > *"While our technicians follow strict non-disclosure procedures and keep customer storage drives disconnected whenever possible, hardware failures (such as dying controllers, failing read/write heads, or electrical shorts) can inherently destabilize storage media."*
    - **Review note:** Acknowledges physical risks inherent in handling failing storage hardware.
11. **Limitation of Monetary Liability:**
    > *"To the maximum extent permitted by applicable Indian law, the total cumulative liability of IT Kingdom, its technicians, and directors for any claim arising out of or related to our service is limited strictly to the amount actually paid by the customer for the specific diagnostic or repair service. In no event shall we be liable for indirect, incidental, consequential, loss of profits, or business interruption damages."*
    - **Review note:** Caps financial exposure to the invoice service amount.
12. **Governing Law & Bengaluru Court Jurisdiction:**
    > *"These terms are governed by and construed in accordance with the laws of India. Any disputes arising in connection with services rendered or hardware supplied shall be subject to the exclusive jurisdiction of the competent courts of Bengaluru, Karnataka, India."*
    - **Review note:** Legal jurisdiction restricted to Bengaluru courts.

---

## 2. Privacy Policy (`frontend/src/screens/PrivacyPolicyScreen.tsx`)

### A. Data Confidentiality & Non-Disclosure Promises
13. **Air-Gapping / No Browsing Guarantee:**
    > *"Storage drives remain private during hardware repair. Technicians do not browse personal files."*
    - **Review note:** Privacy standard ensuring client files remain private.
14. **No Password Requirement for Hardware Repairs:**
    > *"Operating system passwords are not requested for hardware repairs unless software diagnosis is specifically authorized."*
    - **Review note:** Minimizes liability by not soliciting device login credentials when doing screen/battery/charging port work.
15. **No Data Cloning / Duplication:**
    > *"Customer data is never cloned, copied, or stored on external media unless explicit data recovery service has been contracted."*
    - **Review note:** Data protection compliance promise.
16. **No Third-Party Telemarketing Selling/Renting:**
    > *"We never sell or rent customer phone numbers or business information to third-party telemarketers."*
    - **Review note:** Privacy assurance under DPDP Act 2023.

### B. Timeline & Retention Promises
17. **Statutory GST Accounting Record Retention:**
    > *"Maintaining service and parts coverage records as stated on invoices."*
    - **Review note:** Compliance with Indian GST record retention rules (typically up to 6–8 years for audited tax invoices).
18. **DPDP Act 2023 Customer Rights & Redressal Timeline:**
    > *"In accordance with the Digital Personal Data Protection (DPDP) Act, 2023, you have the right to review, update, or request deletion of your contact records once statutory GST accounting requirements have elapsed. For privacy inquiries or data requests, contact our desk at support@itkingdom.in."*
    - **Review note:** Establishes communication channel for data access/deletion requests.

---

## 3. Booking & Dispatch Promises (`frontend/src/components/RepairBookingModal.tsx`)

19. **Digital Chain-of-Custody Receipt on Handover:**
    > *"Our technician collects your device with a digital receipt. Careful handling during transit."*
    - **Review note:** Obligation to issue a digital receipt/booking reference upon device pickup.
20. **Booking Slot Notice Window (1 Hour):**
    > *"Booking requires ≥ 1 hr notice (Kolkata Time)."*
    - **Review note:** Operational dispatch rule preventing impossible instant same-hour bookings.

---

## 4. Invoicing & Commercial Promises (`TermsScreen.tsx`, `CorporateScreen.tsx`)

21. **Official GST Invoicing & Input Credit Eligibility:**
    > *"All retail sales, refurbished machines, parts replacements, and corporate maintenance contracts are billed with authentic Goods and Services Tax (GST) invoices. Payment is due upon satisfactory completion of repairs or hardware delivery."*
    - **Review note:** Promise to provide valid GSTIN tax invoices with appropriate HSN/SAC codes for corporate B2B 18% input credit.
22. **Corporate On-Site Visit & Standby Support Units:**
    > *"On-site technician dispatch across Bengaluru commercial corridors with temporary backup laptops to keep work moving during repairs."*
    - **Review note:** Corporate client promise of loaner machines during lengthy hardware servicing.

---

## Summary Action for Client / Business Owner
- [ ] Confirm the 60-day unclaimed hardware holding and disposition timeline.
- [ ] Confirm standard parts warranty documentation protocol (invoice-specified warranty).
- [ ] Confirm GST invoice generation details (GSTIN, legal entity trade name).
- [ ] Confirm support email and phone points of contact for legal notices.
