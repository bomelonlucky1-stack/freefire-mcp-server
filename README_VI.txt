FREE FIRE MCP SERVER - HUONG DAN TIENG VIET

1) Tai 4 file nay len repository GitHub:
   - package.json
   - server.js
   - render.yaml
   - README_VI.txt

2) Tren Render:
   - Tao Web Service tu repository GitHub.
   - Build Command: npm install
   - Start Command: npm start
   - Them 2 Environment Variables:
       FREE_FIRE_API_BASE = dia chi API base do nha cung cap cap
       FREE_FIRE_API_KEY = API key cua ban
   - Khong dua API key vao GitHub, README, hoac chat.

3) Kiem tra:
   Mo https://TEN-MAY-CHU.onrender.com/health
   Ket qua mong doi: {"ok":true,"service":"freefire-mcp-server"}

4) MCP endpoint:
   https://TEN-MAY-CHU.onrender.com/mcp

CAN LUU Y:
- Day la bo khung MCP; endpoint, tham so uid/region, header x-api-key va cac duong dan
  info/stats/bancheck phai khop tai lieu API ma ban dang dung.
- Chua the xac nhan API key, endpoint hoac du lieu Free Fire neu chua co tai lieu
  chinh thuc va chua thu ket noi.
- API khong phai API chinh thuc cua Garena thi ket qua co the khong day du/chinh xac.
- Khong co cach suy ra ban vinh vien hay ban tam thoi chi tu UID neu API khong cung cap.
