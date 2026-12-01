# Reyestri aktiv etmək (təxminən 5 dəqiqə)

1. https://sheets.google.com → yeni boş cədvəl yarat, adını "IndustrCons Registry" qoy.
2. Menyu: **Extensions → Apps Script**. Açılan redaktorda köhnə kodu sil, `Code.gs` faylının məzmununu yapışdır, **Save**.
3. **Deploy → New deployment** → işarə (⚙) → **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   Deploy bas, icazələri təsdiqlə (Google "unverified app" xəbərdarlığı çıxarsa: Advanced → Go to project).
4. Verilən **Web app URL** (sonu `/exec` ilə bitir) kopyala.
5. GitHub-da `js/verify-config.js` faylını aç, `''` içinə URL-i yapışdır:
   `window.IC_VERIFY_ENDPOINT = 'https://script.google.com/macros/s/XXXX/exec';`
   Commit et.
6. Yoxla: bir sertifikat səhifəsini aç (qeydə alınır), cədvəldə "Registry" vərəqində yeni sətir görünməlidir. Sonra QR linkini `verify.html`-də aç: "Registered in the IndustrCons register" görünməlidir.

Qeyd: kodu dəyişsən, Deploy → Manage deployments → Edit → New version seçməlisən, yoxsa köhnə kod işləyir.
Reyestr yalnız sertifikatın qeydə alındığını göstərir; tapşırıqların həqiqətən həll olunduğunu sübut etmir.
