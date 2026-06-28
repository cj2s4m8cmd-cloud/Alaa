"use strict";

const API_BASE = "/.netlify/functions/";
const ADMIN_TOKEN_KEY = "admin_token";

function $(id){
  return document.getElementById(id);
}

function qs(selector, root=document){
  return root.querySelector(selector);
}

function qsa(selector, root=document){
  return [...root.querySelectorAll(selector)];
}

function esc(value){
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));
}

function setText(id, text){
  const el = $(id);
  if(el) el.textContent = text ?? "";
}

function show(el, display="block"){
  if(typeof el === "string") el = $(el);
  if(el) el.style.display = display;
}

function hide(el){
  if(typeof el === "string") el = $(el);
  if(el) el.style.display = "none";
}

function toast(message, type="success", timeout=3200){
  let host = $("toastHost");
  if(!host){
    host = document.createElement("div");
    host.id = "toastHost";
    host.className = "toast-host";
    document.body.appendChild(host);
  }

  const item = document.createElement("div");
  item.className = `toast ${type}`;
  item.textContent = message;
  host.appendChild(item);

  requestAnimationFrame(() => item.classList.add("show"));
  setTimeout(() => {
    item.classList.remove("show");
    setTimeout(() => item.remove(), 250);
  }, timeout);
}

function setMsg(id, text, type="success"){
  const el = $(id);
  if(!el) return;
  el.className = `msg ${type}`;
  el.textContent = text;
  el.style.display = "block";
}

function clearMsg(id){
  const el = $(id);
  if(!el) return;
  el.textContent = "";
  el.style.display = "none";
  el.className = "msg";
}

function setLoading(button, loadingText="جاري المعالجة..."){
  if(!button) return () => {};
  const oldText = button.innerHTML;
  const oldDisabled = button.disabled;
  button.disabled = true;
  button.dataset.loading = "true";
  button.innerHTML = `<span class="spinner"></span>${esc(loadingText)}`;
  return () => {
    button.disabled = oldDisabled;
    button.dataset.loading = "false";
    button.innerHTML = oldText;
  };
}

function getAdminToken(){
  return localStorage.getItem(ADMIN_TOKEN_KEY) || "";
}

function setAdminToken(token){
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

function clearAdminToken(){
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

async function api(path, options={}){
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeout || 18000);

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  const token = getAdminToken();
  if(token) headers.Authorization = "Bearer " + token;

  const finalOptions = {
    ...options,
    headers,
    signal: controller.signal,
    cache: "no-store"
  };

  try{
    const res = await fetch(API_BASE + path, finalOptions);
    const raw = await res.text();
    let data = {};

    try{
      data = raw ? JSON.parse(raw) : {};
    }catch(e){
      data = { error: raw || "رد غير مفهوم من الخادم" };
    }

    if(!res.ok){
      const message = data.error || data.details || `حدث خطأ في الخادم (${res.status})`;
      const err = new Error(message);
      err.status = res.status;
      err.data = data;
      throw err;
    }

    return data;
  }catch(error){
    if(error.name === "AbortError"){
      throw new Error("انتهت مهلة الاتصال. جرّب مرة أخرى بعد ثوانٍ.");
    }
    if(error.message === "Failed to fetch"){
      throw new Error("فشل الاتصال بالخادم. تأكد أن النشر اكتمل وأن الإنترنت يعمل.");
    }
    throw error;
  }finally{
    clearTimeout(timeout);
  }
}

function liveClock(id){
  const el = $(id);
  if(!el) return;

  function tick(){
    const n = new Date();
    const time = [n.getHours(), n.getMinutes(), n.getSeconds()]
      .map(x => String(x).padStart(2, "0"))
      .join(":");
    el.textContent = time;
  }

  tick();
  return setInterval(tick, 1000);
}

function formatDateTime(value){
  if(!value) return "—";
  try{
    return new Date(value).toLocaleString("ar-JO", {
      year:"numeric",
      month:"2-digit",
      day:"2-digit",
      hour:"2-digit",
      minute:"2-digit"
    });
  }catch(e){
    return String(value);
  }
}

function copyText(text){
  if(navigator.clipboard && window.isSecureContext){
    return navigator.clipboard.writeText(text);
  }

  const input = document.createElement("textarea");
  input.value = text;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.appendChild(input);
  input.focus();
  input.select();
  document.execCommand("copy");
  input.remove();
  return Promise.resolve();
}

function createGateToken(){
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return "GATE-" + Array.from(bytes)
    .map(b => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

function pageReady(fn){
  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", fn);
  }else{
    fn();
  }
}
