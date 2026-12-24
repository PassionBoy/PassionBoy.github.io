/* 统一访问验证门：口令哈希在 password.js，验证状态仅本次标签页会话有效 */
(function(){
  var PASSWORD_HASH = window.PASSWORD_HASH || '';
  var UK = 'pm-gate-unlocked-v1';
  try { if (sessionStorage.getItem(UK) === '1') return; } catch(e){}
  if (!PASSWORD_HASH) return;

  function digest(s){
    if (window.crypto && window.crypto.subtle && window.TextEncoder){
      return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function(b){
        return 's256:' + Array.prototype.map.call(new Uint8Array(b), function(x){ return ('0'+x.toString(16)).slice(-2); }).join('');
      });
    }
    var h = 5381;
    for (var i=0;i<s.length;i++){ h = (((h<<5)+h) ^ s.charCodeAt(i)) >>> 0; }
    return Promise.resolve('h:' + h.toString(16));
  }

  function init(){
    var st = document.createElement('style');
    st.textContent = '.pm-gate-mask{position:fixed;inset:0;z-index:99999;background:#f5f6f8;display:flex;align-items:center;justify-content:center;padding:20px}' +
      '@media(prefers-color-scheme:dark){.pm-gate-mask{background:#0d1117}}' +
      '.pm-gate-box{background:#fff;border:1px solid #d8dee4;border-radius:16px;padding:34px 28px;width:100%;max-width:370px;text-align:center;box-shadow:0 14px 44px rgba(0,0,0,.18)}' +
      '@media(prefers-color-scheme:dark){.pm-gate-box{background:#161b22;border-color:#30363d}}' +
      '.pm-gate-box h2{font-size:19px;margin:0 0 8px;font-weight:600}' +
      '.pm-gate-hint{color:#656d76;font-size:13px;margin:0 0 22px}' +
      '.pm-gate-box input{width:100%;box-sizing:border-box;padding:11px 13px;margin-bottom:12px;border:1px solid #d8dee4;border-radius:8px;background:#f5f6f8;color:#1f2328;font-size:14px}' +
      '@media(prefers-color-scheme:dark){.pm-gate-hint{color:#8b949e}.pm-gate-box input{background:#0d1117;border-color:#30363d;color:#e6edf3}}' +
      '.pm-gate-box button{width:100%;padding:11px;font-size:14px;border:0;border-radius:8px;background:#1a7f37;color:#fff;cursor:pointer;font-family:inherit}' +
      '.pm-gate-msg{min-height:18px;color:#d1242f;font-size:12.5px;margin-top:10px}';
    document.head.appendChild(st);

    var mask = document.createElement('div');
    mask.className = 'pm-gate-mask';
    mask.innerHTML = '<div class="pm-gate-box"><div style="font-size:38px;margin-bottom:10px">🔒</div>' +
      '<h2>高等数学详尽讲义 · 访问验证</h2><p class="pm-gate-hint">请输入访问口令</p>' +
      '<input type="password" id="pm-gate-pw" placeholder="请输入口令" maxlength="32" autocomplete="off">' +
      '<button id="pm-gate-ok">解锁进入</button><div class="pm-gate-msg" id="pm-gate-msg"></div></div>';
    document.body.appendChild(mask);
    document.body.style.overflow = 'hidden';
    var pw = document.getElementById('pm-gate-pw');
    var ok = document.getElementById('pm-gate-ok');
    var msg = document.getElementById('pm-gate-msg');
    function submit(){
      msg.textContent = '';
      var v = pw.value.trim();
      if (!v){ msg.textContent = '请输入口令'; return; }
      digest(v).then(function(h){
        if (h === PASSWORD_HASH){
          try { sessionStorage.setItem(UK,'1'); } catch(e){}
          mask.remove(); document.body.style.overflow = '';
        } else { msg.textContent = '口令不正确，请重试'; pw.value = ''; }
      });
    }
    ok.onclick = submit;
    pw.addEventListener('keydown', function(e){ if (e.key === 'Enter') submit(); });
    pw.focus();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
