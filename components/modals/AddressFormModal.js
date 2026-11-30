/**
 * ==========================================================================
 * COMPONENT: Address Form Modal (คอมโพเนนต์เพิ่ม/แก้ไขที่อยู่จัดส่ง)
 * File: components/modals/AddressFormModal.js
 * Description: Reusable modal component for creating and editing shipping
 *              addresses with 6 fields, Thai cascading location selector,
 *              live preview card, and mobile/tablet responsive behavior.
 * ==========================================================================
 */

(function (global) {
  'use strict';

  const ADDRESS_FORM_MODAL_HTML = `
  <div class="modal-backdrop" id="addressFormModal" role="dialog" aria-modal="true" aria-labelledby="addressFormModalTitle" onclick="if (event.target === this) closeAddressFormModal()">
    <div class="modal-container modal-address-form-container">
      <div class="modal-header">
        <h3 class="modal-title" id="addressFormModalTitle">
          <i class="fa-solid fa-location-dot" style="color: var(--accent-gold);"></i>
          <span id="addressFormModalTitleText">เพิ่มที่อยู่จัดส่งใหม่</span>
        </h3>
        <button type="button" class="modal-close" onclick="closeAddressFormModal()" aria-label="ปิดหน้าต่าง">&times;</button>
      </div>

      <form id="addressForm" onsubmit="handleSaveAddressForm(event)">
        <div class="modal-body address-modal-body">
          <input type="hidden" id="addrEditId" value="">

          <!-- Live Address Preview Card -->
          <div class="address-preview-card" id="addressPreviewCard">
            <div class="addr-preview-top">
              <span class="address-type-badge type-home" id="addrPreviewTypeBadge">
                <i class="fa-solid fa-house"></i> บ้าน
              </span>
              <span class="addr-preview-label">ตัวอย่างการแสดงผลที่อยู่จัดส่ง</span>
            </div>
            <div class="addr-preview-recipient">
              <strong id="addrPreviewName">ชื่อ-นามสกุลผู้รับ</strong>
              <span class="addr-preview-sep">•</span>
              <span id="addrPreviewPhone">0XX-XXX-XXXX</span>
            </div>
            <div class="addr-preview-text" id="addrPreviewAddress">
              บ้านเลขที่ ซอย หมู่ ถนน แขวง, ตำบล/แขวง, อำเภอ/เขต, จังหวัด รหัสไปรษณีย์
            </div>
            <div class="addr-preview-landmark" id="addrPreviewLandmark" style="display: none;">
              <i class="fa-solid fa-map-pin"></i> <span></span>
            </div>
          </div>

          <!-- Field 6: ที่ทำงาน หรือ บ้าน -->
          <div class="form-group address-form-group">
            <label class="form-label-gold">
              <i class="fa-solid fa-tag"></i> ประเภทสถานที่ (ที่ทำงาน หรือ บ้าน) <span class="required" style="color:#ef4444;">*</span>
            </label>
            <input type="hidden" id="addrType" value="home">
            <div class="address-type-selector" role="radiogroup" aria-label="เลือกประเภทสถานที่">
              <button type="button" class="address-type-option active" id="addrTypeBtnHome" data-type="home" onclick="selectAddressType('home')" aria-pressed="true">
                <span class="addr-type-icon"><i class="fa-solid fa-house"></i></span>
                <span class="addr-type-text">
                  <strong>บ้าน (Home)</strong>
                  <small>ที่พักอาศัยส่วนตัว</small>
                </span>
              </button>
              <button type="button" class="address-type-option" id="addrTypeBtnWork" data-type="work" onclick="selectAddressType('work')" aria-pressed="false">
                <span class="addr-type-icon"><i class="fa-solid fa-building"></i></span>
                <span class="addr-type-text">
                  <strong>ที่ทำงาน (Work)</strong>
                  <small>ออฟฟิศ / สำนักงาน</small>
                </span>
              </button>
            </div>
          </div>

          <!-- Fields 1 & 2: ชื่อ-นามสกุล & เบอร์โทร -->
          <div class="address-form-grid-2col">
            <div class="form-group address-form-group">
              <label for="addrFullName" class="form-label-gold">
                <i class="fa-solid fa-user"></i> ชื่อ - นามสกุล <span class="required" style="color:#ef4444;">*</span>
              </label>
              <input type="text" id="addrFullName" class="composer-input address-input" placeholder="ระบุชื่อ-นามสกุลผู้รับสินค้า" oninput="updateAddressLivePreview()" required>
            </div>

            <div class="form-group address-form-group">
              <label for="addrPhone" class="form-label-gold">
                <i class="fa-solid fa-phone"></i> เบอร์โทร <span class="required" style="color:#ef4444;">*</span>
              </label>
              <input type="tel" id="addrPhone" class="composer-input address-input" placeholder="08X-XXX-XXXX" maxlength="13" oninput="formatThaiPhoneInput(this); updateAddressLivePreview()" required>
            </div>
          </div>

          <!-- Field 3: ที่อยู่ (จังหวัด อำเภอ ตำบล รหัสไปรษณีย์) -->
          <div class="form-group address-form-group">
            <label class="form-label-gold">
              <i class="fa-solid fa-map-location-dot"></i> ที่อยู่ (จังหวัด อำเภอ ตำบล รหัสไปรษณีย์) <span class="required" style="color:#ef4444;">*</span>
            </label>
            <div class="address-location-grid">
              <div class="address-location-item">
                <label for="addrProvince" class="addr-sublabel">จังหวัด</label>
                <select id="addrProvince" class="composer-input form-select-custom address-input" onchange="handleAddrProvinceChange()" required>
                  <option value="">-- เลือกจังหวัด --</option>
                </select>
              </div>
              <div class="address-location-item">
                <label for="addrDistrict" class="addr-sublabel">อำเภอ / เขต</label>
                <select id="addrDistrict" class="composer-input form-select-custom address-input" onchange="handleAddrDistrictChange()" required disabled>
                  <option value="">-- เลือกอำเภอ/เขต --</option>
                </select>
              </div>
              <div class="address-location-item">
                <label for="addrSubdistrict" class="addr-sublabel">ตำบล / แขวง</label>
                <select id="addrSubdistrict" class="composer-input form-select-custom address-input" onchange="handleAddrSubdistrictChange()" required disabled>
                  <option value="">-- เลือกตำบล/แขวง --</option>
                </select>
              </div>
              <div class="address-location-item">
                <label for="addrPostalCode" class="addr-sublabel">รหัสไปรษณีย์</label>
                <input type="text" id="addrPostalCode" class="composer-input address-input" placeholder="เช่น 10110" maxlength="5" inputmode="numeric" oninput="this.value = this.value.replace(/\\D/g, '').slice(0, 5); updateAddressLivePreview()" required>
              </div>
            </div>

            <!-- Custom Location Fallback -->
            <div class="address-custom-location-grid" id="addrCustomLocationGroup" style="display: none;">
              <div class="address-location-item">
                <label for="addrCustomProvince" class="addr-sublabel">ระบุจังหวัดเอง *</label>
                <input type="text" id="addrCustomProvince" class="composer-input address-input" placeholder="เช่น เชียงราย" oninput="updateAddressLivePreview()">
              </div>
              <div class="address-location-item">
                <label for="addrCustomDistrict" class="addr-sublabel">ระบุอำเภอ/เขต *</label>
                <input type="text" id="addrCustomDistrict" class="composer-input address-input" placeholder="เช่น เมืองเชียงราย" oninput="updateAddressLivePreview()">
              </div>
              <div class="address-location-item">
                <label for="addrCustomSubdistrict" class="addr-sublabel">ระบุตำบล/แขวง *</label>
                <input type="text" id="addrCustomSubdistrict" class="composer-input address-input" placeholder="เช่น รอบเวียง" oninput="updateAddressLivePreview()">
              </div>
            </div>
          </div>

          <!-- Field 4: บ้านเลขที่ ซอย หมู่ ถนน แขวง -->
          <div class="form-group address-form-group">
            <label for="addrStreetDetail" class="form-label-gold">
              <i class="fa-solid fa-road"></i> บ้านเลขที่ ซอย หมู่ ถนน แขวง <span class="required" style="color:#ef4444;">*</span>
            </label>
            <textarea id="addrStreetDetail" class="report-textarea address-textarea" rows="2" placeholder="เช่น 88/12 ซอยสุขุมวิท 55 หมู่ 2 ถนนสุขุมวิท แขวงคลองตันเหนือ" oninput="updateAddressLivePreview()" required></textarea>
            <small class="form-helper-text">ระบุรายละเอียดที่อยู่ให้ครบถ้วนเพื่อให้ขนส่งนำส่งได้อย่างแม่นยำ</small>
          </div>

          <!-- Field 5: จุดสังเกต (Optional) -->
          <div class="form-group address-form-group">
            <label for="addrLandmark" class="form-label-gold">
              <i class="fa-solid fa-map-pin"></i> จุดสังเกต <span class="addr-optional-tag">(ไม่บังคับ)</span>
            </label>
            <input type="text" id="addrLandmark" class="composer-input address-input" placeholder="เช่น ใกล้ BTS ทองหล่อ, หน้าปากซอยมี 7-Eleven, ตึกสีเทา" oninput="updateAddressLivePreview()">
          </div>

          <!-- Default Address Checkbox -->
          <label class="address-default-checkbox-wrap">
            <input type="checkbox" id="addrIsDefault">
            <span class="addr-checkbox-custom"></span>
            <span class="addr-checkbox-label">ตั้งเป็นที่อยู่จัดส่งเริ่มต้น (Default Address)</span>
          </label>
        </div>

        <div class="modal-footer address-modal-footer">
          <button type="button" class="btn btn-view" onclick="closeAddressFormModal()">ยกเลิก</button>
          <button type="submit" class="btn btn-profile-primary btn-profile-edit">
            <i class="fa-solid fa-floppy-disk"></i> บันทึกที่อยู่
          </button>
        </div>
      </form>
    </div>
  </div>
  `.trim();

  const AddressFormModal = {
    template: ADDRESS_FORM_MODAL_HTML,

    mount: function (target) {
      if (document.getElementById('addressFormModal')) {
        this.initEvents();
        return document.getElementById('addressFormModal');
      }

      let targetEl = null;
      if (typeof target === 'string') {
        targetEl = document.querySelector(target);
      } else if (target instanceof HTMLElement) {
        targetEl = target;
      }

      if (!targetEl) {
        targetEl = document.getElementById('addressFormModalContainer') ||
                   document.querySelector('address-form-modal');
      }

      if (targetEl) {
        targetEl.innerHTML = ADDRESS_FORM_MODAL_HTML;
      } else if (document.body) {
        const wrapper = document.createElement('div');
        wrapper.id = 'addressFormModalContainer';
        wrapper.innerHTML = ADDRESS_FORM_MODAL_HTML;
        document.body.appendChild(wrapper);
      }

      this.initEvents();
      return document.getElementById('addressFormModal');
    },

    initEvents: function () {
      const modal = document.getElementById('addressFormModal');
      if (!modal || modal.dataset.eventsBound === 'true') return;

      modal.addEventListener('click', function (e) {
        if (e.target === modal) {
          if (typeof global.closeAddressFormModal === 'function') {
            global.closeAddressFormModal();
          } else {
            modal.classList.remove('open');
          }
        }
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal.classList.contains('open')) {
          if (typeof global.closeAddressFormModal === 'function') {
            global.closeAddressFormModal();
          } else {
            modal.classList.remove('open');
          }
        }
      });

      modal.dataset.eventsBound = 'true';
    },

    open: function (editId, options) {
      if (!document.getElementById('addressFormModal')) {
        this.mount();
      }
      if (typeof global.openAddressFormModal === 'function') {
        global.openAddressFormModal(editId, options);
      } else {
        const modal = document.getElementById('addressFormModal');
        if (modal) modal.classList.add('open');
      }
    },

    close: function () {
      if (typeof global.closeAddressFormModal === 'function') {
        global.closeAddressFormModal();
      } else {
        const modal = document.getElementById('addressFormModal');
        if (modal) modal.classList.remove('open');
      }
    }
  };

  if (typeof customElements !== 'undefined' && !customElements.get('address-form-modal')) {
    customElements.define('address-form-modal', class extends HTMLElement {
      connectedCallback() {
        if (!this.innerHTML.trim()) {
          this.innerHTML = ADDRESS_FORM_MODAL_HTML;
          AddressFormModal.initEvents();
        }
      }
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        AddressFormModal.mount();
      });
    } else {
      AddressFormModal.mount();
    }
  }

  global.AddressFormModal = AddressFormModal;

})(typeof window !== 'undefined' ? window : this);
