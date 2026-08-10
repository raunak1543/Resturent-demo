/**
 * Google Ads Integration Module for BBQ Delight
 * Handles Google Tag (gtag.js) initialization, conversion event tracking,
 * and dynamic configuration management.
 */

(function () {
  const STORAGE_KEY_TAG_ID = 'bbq_google_ads_tag_id';
  const STORAGE_KEY_LABEL = 'bbq_google_ads_conversion_label';

  // Default placeholders (Replace with your actual Google Ads ID & Label or set via Admin UI)
  const DEFAULT_TAG_ID = 'AW-123456789';
  const DEFAULT_CONVERSION_LABEL = 'CONVERSION_LABEL';

  /**
   * Get current Google Ads configuration
   */
  function getConfig() {
    const tagId = localStorage.getItem(STORAGE_KEY_TAG_ID) || DEFAULT_TAG_ID;
    const conversionLabel = localStorage.getItem(STORAGE_KEY_LABEL) || DEFAULT_CONVERSION_LABEL;
    return { tagId, conversionLabel };
  }

  /**
   * Save Google Ads configuration to local storage and re-initialize tag
   */
  function saveConfig(tagId, conversionLabel) {
    const cleanTagId = (tagId || '').trim();
    const cleanLabel = (conversionLabel || '').trim();

    if (cleanTagId) {
      localStorage.setItem(STORAGE_KEY_TAG_ID, cleanTagId);
    } else {
      localStorage.removeItem(STORAGE_KEY_TAG_ID);
    }

    if (cleanLabel) {
      localStorage.setItem(STORAGE_KEY_LABEL, cleanLabel);
    } else {
      localStorage.removeItem(STORAGE_KEY_LABEL);
    }

    initGoogleTag(cleanTagId || DEFAULT_TAG_ID);
    console.log('[Google Ads] Configuration updated:', { tagId: cleanTagId, conversionLabel: cleanLabel });
  }

  /**
   * Initialize Google Tag (gtag.js)
   */
  function initGoogleTag(tagId) {
    if (!tagId) {
      const config = getConfig();
      tagId = config.tagId;
    }

    // Setup dataLayer and gtag function
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
    }

    window.gtag('js', new Date());
    window.gtag('config', tagId);

    // Inject Google Tag script into head if not already present
    const existingScript = document.getElementById('google-tag-script');
    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'google-tag-script';
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tagId)}`;
      document.head.appendChild(script);
      console.log(`[Google Ads] Google Tag initialized with ID: ${tagId}`);
    } else if (existingScript.src !== `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tagId)}`) {
      existingScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tagId)}`;
      console.log(`[Google Ads] Google Tag updated script source to ID: ${tagId}`);
    }
  }

  /**
   * Track Google Ads Conversion Event
   * @param {string} [customLabel] - Optional custom conversion label
   * @param {number} [value] - Optional conversion monetary value (default: 1.0)
   * @param {string} [currency] - Optional currency code (default: 'USD')
   */
  function trackConversion(customLabel, value = 1.0, currency = 'USD') {
    const config = getConfig();
    const tagId = config.tagId;
    const label = customLabel || config.conversionLabel;

    const sendToTarget = `${tagId}/${label}`;

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'conversion', {
        send_to: sendToTarget,
        value: value,
        currency: currency
      });

      console.log('🎯 [Google Ads Conversion] Event sent successfully!', {
        send_to: sendToTarget,
        value,
        currency,
        timestamp: new Date().toISOString()
      });
      return true;
    } else {
      console.warn('⚠️ [Google Ads Conversion] gtag function not available.');
      return false;
    }
  }

  // Expose module globally
  window.GoogleAdsManager = {
    getConfig,
    saveConfig,
    initGoogleTag,
    trackConversion,
    DEFAULT_TAG_ID,
    DEFAULT_CONVERSION_LABEL
  };

  // Auto-initialize Google Tag on page load
  document.addEventListener('DOMContentLoaded', () => {
    initGoogleTag();
  });
})();
