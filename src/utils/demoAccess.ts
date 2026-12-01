// Tayyor namunani qo'yish tugmalari faqat o'qituvchi va adminga (yoki ?demo=1 bilan) ko'rinadi.
export function canUseDemo(): boolean {
  try {
    if (new URLSearchParams(window.location.search).get('demo') === '1') return true;
    const r = window.localStorage.getItem('e_poligon_role_v1');
    return !r || r === 'oqituvchi' || r === 'admin';
  } catch {
    return true;
  }
}
