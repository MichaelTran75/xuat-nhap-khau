  const vn = (v, d = 1) => v.toFixed(d).replace('.', ',');
  const FONT = "'Be Vietnam Pro', 'Roboto Condensed', sans-serif";
  const screens = [0, 1, 2].map(v => canvasTex(2048, 1280, (c) => {
    c.scale(2, 2); const w = 1024, h = 640;
    const bg = c.createLinearGradient(0, 0, 0, h); [['#1d3a63', '#3f6d9e', '#e2a878'], ['#141c33', '#34406b', '#a8627a'], ['#0f3d46', '#2f7f7c', '#e6d29a']][v].forEach((k, i) => bg.addColorStop(i * .42, k));
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    for (let k = 0; k < 5; k++) {
      c.fillStyle = `rgba(${18 + (4 - k) * 14},${34 + (4 - k) * 16},${58 + (4 - k) * 15},${.4 + k * .13})`; c.beginPath(); c.moveTo(0, h);
      for (let x = 0; x <= w; x += 4) c.lineTo(x, h * (.6 + k * .075) - fbm(x / (130 - k * 14), k * 9 + v * 3, 1) * (130 - k * 14)); c.lineTo(w, h); c.fill();
    }
    c.fillStyle = 'rgba(14,18,26,.62)'; c.fillRect(0, 0, w, 24);
    c.fillStyle = '#eef1f6'; c.font = `600 12.5px ${FONT}`; c.fillText('◆    Tệp     Sửa     Xem     Cửa sổ     Trợ giúp', 12, 16.5); c.fillText('T7 12 Th12   21:07', w - 118, 16.5);
    const win = (x, y, ww, hh, title, dark) => {
      c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 26; c.shadowOffsetY = 12; c.fillStyle = dark ? '#1b202b' : '#fbfcfd'; c.beginPath(); c.roundRect(x, y, ww, hh, 9); c.fill(); c.restore();
      c.save(); c.beginPath(); c.roundRect(x, y, ww, hh, 9); c.clip(); c.fillStyle = dark ? '#2a3140' : '#e6e9ed'; c.fillRect(x, y, ww, 28); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(x, y + 27.5, ww, .8); c.restore();
      ['#ee6a5f', '#f5bd4f', '#61c454'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(x + 16 + i * 18, y + 14, 5.4, 0, 7); c.fill(); });
      c.fillStyle = dark ? '#c9d2e0' : '#39424e'; c.font = `600 12.5px ${FONT}`; c.textAlign = 'center'; c.fillText(title, x + ww / 2, y + 18.5); c.textAlign = 'left';
    };
    if (v === 0) {
      win(46, 50, 620, 478, 'Xuất khẩu 2025 — theo nhóm ngành');
      c.fillStyle = '#1e2a38'; c.font = `700 30px ${FONT}`; c.fillText(vn(TRADE.exportTotal, 2) + ' tỷ USD', 70, 116); c.fillStyle = '#2c8a5b'; c.font = `600 14px ${FONT}`; c.fillText(`▲ ${vn((TRADE.growth.export[11] / TRADE.growth.export[10] - 1) * 100)}% so với 2024`, 300, 114);
      [['ind', '#4c86bf'], ['agr', '#69a95b'], ['fuel', '#a5855b']].forEach(([key, k], i) => {
        const { name: n, share: p, value } = TRADE.exportGroups[key], val = vn(value);
        const y = 150 + i * 50; c.fillStyle = '#4a5563'; c.font = `500 13.5px ${FONT}`; c.fillText(n, 70, y); c.textAlign = 'right'; c.fillStyle = '#1e2a38'; c.font = `700 13.5px ${FONT}`; c.fillText(`${val} tỷ  ·  ${vn(p)}%`, 640, y); c.textAlign = 'left';
        c.fillStyle = '#e8ecf0'; c.beginPath(); c.roundRect(70, y + 9, 570, 15, 7); c.fill(); c.fillStyle = k; c.beginPath(); c.roundRect(70, y + 9, Math.max(6, 5.7 * p), 15, Math.min(7, 2.85 * p)); c.fill();
      });
      const X = TRADE.growth.export.slice(0, TRADE.growth.partial);
      c.strokeStyle = '#e3e7ec'; c.lineWidth = 1; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(70, 330 + i * 40); c.lineTo(640, 330 + i * 40); c.stroke(); }
      X.forEach((q, i) => { const bh = q / 480 * 165, x = 80 + i * 47; const gr = c.createLinearGradient(0, 490 - bh, 0, 490); gr.addColorStop(0, '#4c86bf'); gr.addColorStop(1, '#8db8de'); c.fillStyle = gr; c.beginPath(); c.roundRect(x, 490 - bh, 30, bh, [4, 4, 0, 0]); c.fill(); c.fillStyle = '#7a8492'; c.font = `500 10px ${FONT}`; c.fillText(String(2014 + i), x + 3, 505); });
      win(700, 92, 276, 316, 'Ghi chú');
      c.fillStyle = '#3b4552'; c.font = `500 13px ${FONT}`; ['Thị trường lớn 2025', ...TRADE.exportMarkets.map((m, i) => `${i + 1}. ${m.name}  ${vn(m.value)} tỷ`), '', 'Điện tử, máy tính dẫn đầu'].forEach((t, i) => c.fillText(t, 720, 150 + i * 26));
    } else if (v === 1) {
      win(40, 46, 664, 500, 'factory_line.py', true);
      c.save(); c.beginPath(); c.rect(40, 74, 664, 472); c.clip(); c.fillStyle = '#161a23'; c.fillRect(40, 74, 128, 472);
      c.font = `500 11.5px ${FONT}`; ['▾ factory', '   ▾ line', '      robot.py', '      vision.py', '      factory_line.py', '   ▸ tests', '   ▸ data', '   README'].forEach((t, i) => { c.fillStyle = i === 4 ? '#fff' : '#8b95a8'; c.fillText(t, 50, 98 + i * 20); });
      const K = '#c678dd', F = '#61afef', S = '#98c379', N = '#d19a66', P = '#d5dbe6', C = '#68738a';
      const code = [[[K, 'import '], [P, 'numpy '], [K, 'as '], [P, 'np']], [[K, 'from '], [P, 'line.robot '], [K, 'import '], [P, 'Arm, Gripper']], [], [[C, '# tốc độ băng chuyền, mét / giây']], [[P, 'BELT = '], [N, '0.42']], [], [[K, 'class '], [F, 'Station'], [P, ':']], [[K, '    def '], [F, '__init__'], [P, '(self, name, cycle='], [N, '3.2'], [P, '):']], [[P, '        self.name = name']], [[P, '        self.cycle = cycle']], [[P, '        self.arm = Arm(axes='], [N, '6'], [P, ')']], [], [[K, '    def '], [F, 'pick'], [P, '(self, part):']], [[P, '        pose = self.arm.'], [F, 'solve'], [P, '(part.xyz)']], [[K, '        if '], [P, 'pose '], [K, 'is None'], [P, ':']], [[K, '            raise '], [F, 'ValueError'], [P, '('], [S, "'ngoài tầm với'"], [P, ')']], [[P, '        self.arm.'], [F, 'move'], [P, '(pose, speed='], [N, '0.8'], [P, ')']], [[K, '        return '], [P, 'Gripper.'], [F, 'close'], [P, '(force='], [N, '12'], [P, ')']], [], [[P, 'line = [Station(n) '], [K, 'for '], [P, 'n '], [K, 'in '], [S, "'ABCDEF'"], [P, ']']], [[F, 'print'], [P, '('], [S, "'6 trạm sẵn sàng'"], [P, ')']]];
      c.font = "500 13px Menlo, monospace"; c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(168, 74 + 13 * 21.5 + 8, 536, 21);
      code.forEach((ln, i) => { c.fillStyle = '#4c566a'; c.textAlign = 'right'; c.fillText(String(i + 1), 194, 98 + i * 21.5); c.textAlign = 'left'; let x = 208; for (const [k, t] of ln) { c.fillStyle = k; c.fillText(t, x, 98 + i * 21.5); x += c.measureText(t).width; } });
      c.restore();
      win(722, 80, 268, 214, 'Terminal', true);
      c.font = '500 11.5px Menlo, monospace'; [['#98c379', '$ python factory_line.py'], ['#d5dbe6', '6 trạm sẵn sàng'], ['#d5dbe6', 'A  3.18s   ok'], ['#d5dbe6', 'B  3.21s   ok'], ['#e5c07b', 'C  3.64s   chậm'], ['#d5dbe6', 'D  3.19s   ok'], ['#98c379', '$ ▌']].forEach(([k, t], i) => { c.fillStyle = k; c.fillText(t, 736, 130 + i * 22); });
    } else {
      win(34, 44, 956, 510, 'Vỏ hộp số — bản vẽ gia công');
      c.save(); c.beginPath(); c.rect(34, 72, 956, 482); c.clip(); c.strokeStyle = '#e4eaf0'; c.lineWidth = .8; for (let x = 34; x < 990; x += 20) { c.beginPath(); c.moveTo(x, 72); c.lineTo(x, 554); c.stroke(); } for (let y = 72; y < 554; y += 20) { c.beginPath(); c.moveTo(34, y); c.lineTo(990, y); c.stroke(); }
      const cx = 330, cy = 315; c.strokeStyle = '#1f3d63'; c.lineWidth = 2.2; for (const r of [170, 150, 84, 46]) { c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); }
      c.beginPath(); for (let i = 0; i <= 240; i++) { const a = i / 240 * TAU, r = 118 + (Math.sin(a * 30) > 0 ? 9 : -4); c[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.fillStyle = 'rgba(86,140,196,.18)'; c.fill(); c.stroke();
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.arc(cx + Math.cos(a) * 160, cy + Math.sin(a) * 160, 6, 0, 7); c.stroke(); }
      c.setLineDash([14, 4, 3, 4]); c.strokeStyle = '#c0504a'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx - 200, cy); c.lineTo(cx + 200, cy); c.moveTo(cx, cy - 200); c.lineTo(cx, cy + 200); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#1f3d63'; c.lineWidth = 2.2; c.strokeRect(640, 170, 110, 290); c.strokeRect(750, 215, 60, 200); c.strokeRect(810, 270, 70, 90); c.lineWidth = .8; for (let i = 0; i < 30; i++) { c.beginPath(); c.moveTo(642, 184 + i * 9.4); c.lineTo(654 + 6, 172 + i * 9.4); c.stroke(); }
      c.fillStyle = '#1f3d63'; c.font = `600 14px ${FONT}`; c.fillText('⌀ 340 h7', cx + 128, cy - 142); c.fillText('⌀ 92 H7', cx - 26, cy + 72); c.fillText('110', 682, 488); c.fillText('60', 772, 488); c.fillText('8 × ⌀12', cx - 206, cy - 150); c.restore();
    }
    c.fillStyle = 'rgba(245,246,250,.34)'; c.beginPath(); c.roundRect(w / 2 - 190, h - 58, 380, 48, 13); c.fill();
    ['#4f9cf0', '#f2994a', '#6fcf97', '#eb5757', '#bb6bd9', '#f2c94c', '#56ccf2', '#828282'].forEach((k, i) => { const x = w / 2 - 176 + i * 45, y = h - 51; const gr = c.createLinearGradient(0, y, 0, y + 34); gr.addColorStop(0, '#fff'); gr.addColorStop(.12, k); gr.addColorStop(1, k); c.fillStyle = gr; c.beginPath(); c.roundRect(x, y, 34, 34, 8); c.fill(); c.fillStyle = '#fff'; c.font = '700 17px sans-serif'; c.textAlign = 'center'; c.fillText('⌂✎✉♪☁☀⚑⚙'[i], x + 17, y + 23.5); c.textAlign = 'left'; });
  }));
