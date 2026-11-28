# NextGen Website — ไฟล์เว็บไซต์ฉบับเต็ม

เว็บไซต์เวอร์ชัน 25 ณ วันที่ 27 พฤศจิกายน 2569 รวมคำแก้ไขล่าสุด
Source commit: ed521156825cc1d8cf57216939ef659d6d5a400c

## เนื้อหาในชุดส่งมอบ

หน้าไทย จีนตัวย่อ และอังกฤษ พร้อม CSS, JavaScript, ภาพประกอบ, QR Code, Popup สอบถามบริการ, ระบบตรวจเบอร์โทรตามประเทศ, API ส่งอีเมล และหน้าแสดงตัวอย่างอีเมล

รวมโค้ดต้นฉบับ ผลลัพธ์ Build และไฟล์ล็อกเวอร์ชันแพ็กเกจ เพิ่ม server.mjs และตัวอย่างตั้งค่า Nginx เพื่อใช้บนเซิร์ฟเวอร์ Node.js ทั่วไป

## ติดตั้งบน VPS หรือเซิร์ฟเวอร์บริษัท

ใช้ Node.js 22 ขึ้นไป พร้อม npm รองรับ Linux และ Windows

1. แตก ZIP และเข้าโฟลเดอร์ NextGen-Website
2. คัดลอก .env.example เป็น .env
   - Linux/macOS ใช้ `cp .env.example .env`
   - Windows PowerShell ใช้ `Copy-Item .env.example .env`
3. สำหรับทดสอบในเครื่อง ตั้ง SITE_ORIGIN=http://localhost:3000
4. รัน `npm start`
5. เปิด http://localhost:3000

มีไฟล์ Build แล้ว จึงรันครั้งแรกได้ด้วย Node.js โดยไม่ต้องติดตั้งแพ็กเกจเพิ่มเติม

## หลังแก้ไขโค้ด

```bash
npm ci
npm run build
npm start
```

หยุดโปรเซสเดิมและเริ่มใหม่หลัง Build
ใช้ npm start สำหรับใช้งานจริง ส่วน npm run dev เป็นตัวอย่างพัฒนาเดิมที่ไม่ได้อ่านค่าบริการส่งอีเมล

## นำขึ้นโดเมนจริง

- ให้ระบบจัดการโปรเซสของเซิร์ฟเวอร์รัน npm start อย่างต่อเนื่อง และเริ่มใหม่เมื่อเครื่องบูต
- เปิด HTTPS และตั้ง SITE_ORIGIN ใน .env เป็น URL จริง เช่น https://www.example.com
- ใช้ Nginx หรือ Reverse Proxy ส่งคำขอไปที่พอร์ต 3000 ตาม nginx.example.conf
- ถ้าเปลี่ยน PORT ให้แก้พอร์ตใน Nginx ให้ตรงกัน
- ถ้า Reverse Proxy อยู่เครื่องเดียวกัน สามารถตั้ง HOST=127.0.0.1

nginx.example.conf เป็นส่วน location สำหรับใส่ใน HTTPS server block ที่ผู้ดูแลเซิร์ฟเวอร์เตรียมไว้

## เปิดการส่งอีเมลอัตโนมัติ

ยังไม่ได้ตั้งค่าบัญชีบริการส่งอีเมล ฟอร์มจะแจ้งว่ารอเชื่อมต่อเมื่อพยายามส่ง

1. เตรียมบัญชี Resend และยืนยันโดเมนอีเมลผู้ส่ง
2. ใส่ RESEND_API_KEY ใน .env
3. ใส่ CONTACT_FROM เป็นอีเมลผู้ส่งที่ยืนยันแล้ว เช่น NextGen <website@your-domain.example>
4. เริ่มเซิร์ฟเวอร์ใหม่
5. ส่งทดสอบจากหน้าเว็บไซต์และตรวจกล่องจดหมายรวมถึง Spam

ผู้รับปัจจุบันคือ suphakrit.c@6pl.com อยู่ในตัวแปร recipient ใน worker/index.js
เมื่อต้องการเปลี่ยนผู้รับ ให้แก้ตัวแปรนี้แล้ว Build ใหม่
ระบบตั้ง Reply-To เป็นอีเมลลูกค้าให้บริษัทตอบกลับได้
การรับอีเมลจริงยังต้องทดสอบหลังตั้งค่าผู้ให้บริการ

## ไฟล์สำหรับแก้ไข

| ไฟล์หรือโฟลเดอร์ | หน้าที่ |
| --- | --- |
| public/index.html | หน้าไทย รวม CSS และข้อความส่วนใหญ่ |
| public/en.html | หน้าอังกฤษ |
| public/zh.html | หน้าจีนตัวย่อ |
| public/assets/ | รูปภาพ QR Code และ JavaScript ที่ Build แล้ว |
| client/phone.js | ตัวเลือกประเทศและตรวจเบอร์โทรบนหน้าเว็บ |
| shared/phone.js | ตรวจเบอร์โทรร่วมกันระหว่างหน้าเว็บและ API |
| worker/index.js | API ส่งอีเมลและรูปแบบอีเมล |
| scripts/build.mjs | Build เว็บไซต์ |
| dist/server/index.js | ผลลัพธ์ Build รวมหน้าเว็บและรูปภาพไว้ในโค้ด |
| server.mjs | ตัวรัน Node.js สำหรับเซิร์ฟเวอร์ทั่วไป |
| .env.example | ตัวอย่างค่าที่ต้องตั้งบนเซิร์ฟเวอร์ |

## เส้นทาง

- / ภาษาไทย
- /en.html ภาษาอังกฤษ
- /zh.html ภาษาจีน
- /api/inquiry รับฟอร์มด้วย POST
- /email-preview ตัวอย่างหน้าตาอีเมล ใช้ข้อมูลสมมติ

## ถ้าใช้ Static Hosting หรือโฮสติ้ง PHP

นำไฟล์ใน public/ ไปวางใน Web Root เพื่อแสดงเว็บไซต์ได้ ปุ่มสลับภาษาใช้ลิงก์แบบ relative จึงรองรับทั้งโดเมนหลักและ Project Pages ที่อยู่ใต้ path ของ repository
ฟอร์มต้องมี API /api/inquiry จาก Node.js หรือปรับ Backend ให้เข้ากับโฮสติ้งก่อนส่งอีเมลได้
หากต้องการใช้ฟังก์ชันครบ ให้เลือกเซิร์ฟเวอร์หรือแพ็กเกจที่รองรับ Node.js

### GitHub Pages

มี workflow ที่ `.github/workflows/pages.yml` สำหรับ Build เว็บไซต์และเผยแพร่ไฟล์จาก `public/` โดยอัตโนมัติเมื่อ Push ไปยัง branch `main`

1. Push โฟลเดอร์โปรเจกต์นี้ขึ้น GitHub โดยให้ `package.json` และ `.github/` อยู่ที่ root ของ repository
2. เปิด Settings → Pages แล้วเลือก Source เป็น GitHub Actions
3. ตรวจผล Build และ Deploy ในแท็บ Actions จากนั้นเปิด URL ที่ GitHub Pages แจ้ง

ถ้า repository ไม่มี branch ชื่อ `main` ให้แก้ branch ใน workflow ให้ตรงกับ branch ที่ใช้เผยแพร่
เว็บไซต์บน GitHub Pages ใช้ Static Hosting จึงไม่รองรับ API `/api/inquiry`; แบบฟอร์มสอบถามต้องเชื่อมต่อ Backend ที่ให้บริการแยกต่างหาก

## ไลบรารีและภาพ

ใช้ libphonenumber-js และ esbuild โดยล็อกเวอร์ชันไว้ใน package-lock.json
ภาพท่าเรือเดิมมาจาก https://images.unsplash.com/photo-1494412519320-aa613dfb7738
QR Code มาจากภาพที่ผู้ใช้ส่งให้
ไม่รวม .env รหัสลับ Git credentials และ node_modules ใน ZIP
