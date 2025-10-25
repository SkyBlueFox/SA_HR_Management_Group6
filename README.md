# SA_HR_Management_Group6


ขั้นตอนการใช้งาน

## 1. สร้าง Container
  ``` docker compose up -d ```
   #### 1.1 ปิดใช้งาน Container
   ```docker stop $(docker ps -q)```

## 2. เข้าฐานข้อมูล MySQL (CLI)
   ```docker exec -it mysql_db mysql -uroot -proot1234```

## 3. เข้าผ่าน phpMyAdmin
   URL: http://localhost:8080

## 4. สร้างไฟล์ .env.local
```
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=dmuser
   DB_PASSWORD=1234
   DB_NAME=hrmsystem
```

## 5. ติดตั้ง dependencies และรันเซิร์ฟเวอร์
   ```npm install```
  ``` npm run dev```
