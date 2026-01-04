
// DỊCH VỤ QUẢN LÝ LICENSE TLX - KẾT NỐI GOOGLE SHEET (SECURE MODE)
// ==================================================================================
// LINK GOOGLE APPS SCRIPT (WEB APP URL)
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwJ9-Tq2z2BrD1cHxD18jG8xfqdrW8SLyXMjIob4O4wWZnm_nDjKgFhTNsDgSK8WC_h/exec";

// ==================================================================================

// Helper: Hàm băm (Hash) ổn định, biến chuỗi dài thành chuỗi ngắn cố định
const simpleHash = (str: string): string => {
  let hash = 0;
  if (str.length === 0) return hash.toString(16).toUpperCase();
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16).toUpperCase();
};

// Helper: Tạo Device ID CỐ ĐỊNH DỰA TRÊN PHẦN CỨNG (HARDWARE FINGERPRINT)
export const getDeviceId = (): string => {
  try {
    const nav = window.navigator;
    const screen = window.screen;

    const screenInfo = `${screen.width}x${screen.height}-${screen.colorDepth}`;
    const cpuInfo = nav.hardwareConcurrency || 'unknown_cpu';
    const localeInfo = `${Intl.DateTimeFormat().resolvedOptions().timeZone}-${nav.language}`;
    const platformInfo = nav.platform || 'unknown_os';
    const rawUA = nav.userAgent;
    
    const fingerprintString = [
      screenInfo,
      cpuInfo,
      localeInfo,
      platformInfo,
      rawUA 
    ].join('||TLX||');

    const hashID = simpleHash(fingerprintString);
    const deviceId = `TLX-DEVICE-${hashID}`;
    
    localStorage.setItem('tlx_device_id', deviceId);
    return deviceId;

  } catch (e) {
    console.warn("Fingerprint Error", e);
    let fallbackId = localStorage.getItem('tlx_device_id');
    if (!fallbackId) {
       fallbackId = `TLX-FALLBACK-${Date.now()}`; 
       localStorage.setItem('tlx_device_id', fallbackId);
    }
    return fallbackId;
  }
};

interface VerifyResult {
  isValid: boolean;
  message: string;
  expiry?: string;       
  expiryTimestamp?: number; 
  maxChars?: number;     
}

export const verifyAndLogLicense = async (key: string): Promise<VerifyResult> => {
  const cleanKey = key.trim().toUpperCase(); 
  const deviceId = getDeviceId();
  
  if (!cleanKey) return { isValid: false, message: "Vui lòng nhập Key." };

  if (GOOGLE_SCRIPT_URL.includes("/library/")) {
    return { 
      isValid: false, 
      message: "LỖI CẤU HÌNH: Link sai định dạng (Library). Vui lòng dùng link Web App (/exec)." 
    };
  }

  try {
    const response = await fetch(`${GOOGLE_SCRIPT_URL}?t=${Date.now()}`, {
      method: 'POST',
      redirect: 'follow', 
      headers: { 'Content-Type': 'text/plain' }, 
      body: JSON.stringify({
        key: cleanKey,
        deviceId: deviceId,
      })
    });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.warn("JSON Parse Error", text);
      return { isValid: false, message: "Lỗi Server: Phản hồi không đúng định dạng JSON." };
    }

    if (data.status === 'success' || data.status === 'logged') {
        let limit = 0;
        if (data.maxChars !== undefined) {
            limit = data.maxChars;
        } else {
            limit = (data.type === 'Lifetime') ? -1 : 10000;
        }

        if (data.type === 'Lifetime') {
            localStorage.setItem('tlx_license_key', cleanKey);
            localStorage.setItem('tlx_license_status', 'active');
            localStorage.setItem('tlx_license_max_chars', limit.toString()); 
            localStorage.removeItem('tlx_license_expiry_ts'); 

            return { 
                isValid: true, 
                message: data.message || "Kích hoạt Vĩnh Viễn thành công.", 
                expiry: "Vĩnh viễn (Lifetime)",
                expiryTimestamp: undefined,
                maxChars: limit
            };
        }
        
        else if (data.expiryTimestamp) {
             const expiryTimestamp = data.expiryTimestamp;
             const expiryDate = new Date(expiryTimestamp);
             
             localStorage.setItem('tlx_license_key', cleanKey);
             localStorage.setItem('tlx_license_status', 'active');
             localStorage.setItem('tlx_license_expiry_ts', expiryTimestamp.toString());
             localStorage.setItem('tlx_license_max_chars', limit.toString());
    
             return {
                isValid: true,
                message: data.message || "Kích hoạt thành công.",
                expiry: `${data.type === 'ShortTerm' ? 'Gói hạn' : 'Có Hạn'} (Hết: ${expiryDate.getDate()}/${expiryDate.getMonth()+1})`,
                expiryTimestamp: expiryTimestamp,
                maxChars: limit
             };
        }
        
        localStorage.setItem('tlx_license_key', cleanKey);
        localStorage.setItem('tlx_license_status', 'active');
        localStorage.setItem('tlx_license_max_chars', '-1');
        return { isValid: true, message: "Kích hoạt thành công.", expiry: "Vĩnh viễn", maxChars: -1 };

    } else if (data.status === 'expired') {
        return { isValid: false, message: "Key này đã hết hạn sử dụng!" };
    } else {
        return { 
            isValid: false, 
            message: data.message || "Key chưa được kích hoạt trên hệ thống (Liên hệ Admin)." 
        };
    }

  } catch (error: any) {
    console.error("Server Check Error:", error);
    return { isValid: false, message: `Lỗi kết nối Server hoặc kiểm tra thất bại. Vui lòng thử lại.` };
  }
};

export const checkLocalLicense = () => {
  const savedKey = localStorage.getItem('tlx_license_key');
  const status = localStorage.getItem('tlx_license_status');
  const expiryTsStr = localStorage.getItem('tlx_license_expiry_ts');
  const maxCharsStr = localStorage.getItem('tlx_license_max_chars');

  let maxChars = maxCharsStr ? parseInt(maxCharsStr, 10) : 0; 

  if (savedKey && status === 'active') {
    if (expiryTsStr) {
      const expiryTs = parseInt(expiryTsStr, 10);
      const now = Date.now();
      
      if (now > expiryTs) {
        localStorage.removeItem('tlx_license_status');
        localStorage.removeItem('tlx_license_expiry_ts');
        localStorage.removeItem('tlx_license_max_chars');
        return { isLicensed: false, key: '', deviceId: getDeviceId(), expiryTimestamp: null, maxChars: 0 };
      }
      
      return { isLicensed: true, key: savedKey, deviceId: getDeviceId(), expiryTimestamp: expiryTs, maxChars: maxChars };
    }

    if (maxChars === 0) maxChars = -1;

    return { isLicensed: true, key: savedKey, deviceId: getDeviceId(), expiryTimestamp: null, maxChars: maxChars };
  }
  return { isLicensed: false, key: '', deviceId: getDeviceId(), expiryTimestamp: null, maxChars: 0 };
};