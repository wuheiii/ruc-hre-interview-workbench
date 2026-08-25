 (function () {
   const STORAGE_KEY = 'ruc-hre-workbench-v1';
 
   let state = null;
   let currentTermDirection = 'ce';
   let termCardRevealed = false;
   let passageCardRevealed = false;
   let qaCardRevealed = false;
 
   const els = {};
 
   function init() {
     cacheElements();
     loadData();
     bindEvents();
     updateStreak();
     populateCategorySelects();
     renderAll();
   }
 
   function cacheElements() {
     // Header
     els.statTerms = document.getElementById('stat-terms');
     els.statPassages = document.getElementById('stat-passages');
     els.statQA = document.getElementById('stat-qa');
     els.statStreak = document.getElementById('stat-streak');
 
     // Navigation
     els.navItems = document.querySelectorAll('.nav-item');
     els.panels = document.querySelectorAll('.panel');
 
     // Terms
     els.termsFilterMastered = document.getElementById('terms-filter-mastered');
     els.termsCategory = document.getElementById('terms-category');
     els.termCard = document.getElementById('term-card');
     els.termEmpty = document.getElementById('terms-empty');
     els.termCategory = document.getElementById('term-category');
     els.termCounter = document.getElementById('term-counter');
     els.termPrompt = document.getElementById('term-prompt');
     els.termAnswer = document.getElementById('term-answer');
     els.btnRevealTerm = document.getElementById('btn-reveal-term');
     els.btnMasterTerm = document.getElementById('btn-master-term');
     els.btnAgainTerm = document.getElementById('btn-again-term');
     els.btnEditTerm = document.getElementById('btn-edit-term');
     els.btnDeleteTerm = document.getElementById('btn-delete-term');
     els.btnAddTerm = document.getElementById('btn-add-term');
     els.btnShuffleTerms = document.getElementById('btn-shuffle-terms');
     els.btnResetTermsFilter = document.getElementById('btn-reset-terms-filter');
 
     // Passages
     els.passagesFilterDone = document.getElementById('passages-filter-done');
     els.passageCard = document.getElementById('passage-card');
     els.passageEmpty = document.getElementById('passages-empty');
     els.passageTitle = document.getElementById('passage-title');
     els.passageCounter = document.getElementById('passage-counter');
     els.passageSource = document.getElementById('passage-source');
     els.passageUserInput = document.getElementById('passage-user-input');
     els.passageReference = document.getElementById('passage-reference');
     els.btnRevealPassage = document.getElementById('btn-reveal-passage');
     els.btnDonePassage = document.getElementById('btn-done-passage');
     els.btnContinuePassage = document.getElementById('btn-continue-passage');
     els.btnEditPassage = document.getElementById('btn-edit-passage');
     els.btnDeletePassage = document.getElementById('btn-delete-passage');
     els.btnAddPassage = document.getElementById('btn-add-passage');
     els.btnShufflePassages = document.getElementById('btn-shuffle-passages');
     els.btnResetPassagesFilter = document.getElementById('btn-reset-passages-filter');
 
     // Q&A
     els.qaFilterMastered = document.getElementById('qa-filter-mastered');
     els.qaCategory = document.getElementById('qa-category');
     els.qaCard = document.getElementById('qa-card');
     els.qaEmpty = document.getElementById('qa-empty');
    els.qaCategoryBadge = document.getElementById('qa-cat');
     els.qaCounter = document.getElementById('qa-counter');
     els.qaQuestion = document.getElementById('qa-question');
     els.qaAnswer = document.getElementById('qa-answer');
     els.btnRevealQA = document.getElementById('btn-reveal-qa');
     els.btnMasterQA = document.getElementById('btn-master-qa');
     els.btnAgainQA = document.getElementById('btn-again-qa');
     els.btnEditQA = document.getElementById('btn-edit-qa');
     els.btnDeleteQA = document.getElementById('btn-delete-qa');
     els.btnAddQA = document.getElementById('btn-add-qa');
     els.btnShuffleQA = document.getElementById('btn-shuffle-qa');
     els.btnResetQAFilter = document.getElementById('btn-reset-qa-filter');
 
     // Progress
     els.progressTerms = document.getElementById('progress-terms');
     els.progressPassages = document.getElementById('progress-passages');
     els.progressQA = document.getElementById('progress-qa');
     els.progressStreak = document.getElementById('progress-streak');
    els.progressByCategory = document.getElementById('progress-by-category');
     els.btnExport = document.getElementById('btn-export');
     els.btnImport = document.getElementById('btn-import');
     els.importFile = document.getElementById('import-file');
     els.btnImportContent = document.getElementById('btn-import-content');
     els.importContentFile = document.getElementById('import-content-file');
     els.btnReset = document.getElementById('btn-reset');
 
     // Modal
     els.modal = document.getElementById('modal');
     els.modalTitle = document.getElementById('modal-title');
     els.modalBody = document.getElementById('modal-body');
     els.modalClose = document.getElementById('modal-close');
     els.modalCancel = document.getElementById('modal-cancel');
     els.modalSave = document.getElementById('modal-save');
   }
 
   function loadData() {
     const raw = localStorage.getItem(STORAGE_KEY);
     if (raw) {
       try {
         state = JSON.parse(raw);
       } catch (e) {
         state = createInitialState();
       }
     } else {
       state = createInitialState();
     }
     ensureStateShape();
   }
 
   function createInitialState() {
     const fresh = JSON.parse(JSON.stringify(STARTER_DATA));
     fresh.progress = { streak: 0, lastStudyDate: null };
     fresh.termsIndex = 0;
     fresh.passagesIndex = 0;
     fresh.qaIndex = 0;
     return fresh;
   }
 
   function ensureStateShape() {
     if (!state.terms) state.terms = [];
     if (!state.passages) state.passages = [];
     if (!state.qa) state.qa = [];
     if (!state.progress) state.progress = { streak: 0, lastStudyDate: null };
     if (typeof state.termsIndex !== 'number') state.termsIndex = 0;
     if (typeof state.passagesIndex !== 'number') state.passagesIndex = 0;
     if (typeof state.qaIndex !== 'number') state.qaIndex = 0;
   }
 
   function saveData() {
     localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
   }
 
   function todayStr() {
     return new Date().toISOString().slice(0, 10);
   }
 
   function yesterdayStr() {
     const d = new Date();
     d.setDate(d.getDate() - 1);
     return d.toISOString().slice(0, 10);
   }
 
   function updateStreak() {
     const today = todayStr();
     const last = state.progress.lastStudyDate;
     if (last === today) return;
     if (last === yesterdayStr()) {
       state.progress.streak += 1;
     } else {
       state.progress.streak = 1;
     }
     state.progress.lastStudyDate = today;
     saveData();
   }
 
   function bindEvents() {
     els.navItems.forEach((btn) => {
       btn.addEventListener('click', () => switchTab(btn.dataset.tab));
     });
 
     // Terms
     els.termsFilterMastered.addEventListener('change', () => { state.termsIndex = 0; renderTerms(); saveData(); });
     els.termsCategory.addEventListener('change', () => { state.termsIndex = 0; renderTerms(); saveData(); });
     els.btnRevealTerm.addEventListener('click', revealTerm);
     els.btnMasterTerm.addEventListener('click', () => { updateStreak(); markTerm(true); });
     els.btnAgainTerm.addEventListener('click', () => { updateStreak(); markTerm(false); });
     els.btnEditTerm.addEventListener('click', () => openModal('term', getFilteredTerms()[state.termsIndex]));
     els.btnDeleteTerm.addEventListener('click', deleteTerm);
     els.btnAddTerm.addEventListener('click', () => openModal('term'));
     els.btnShuffleTerms.addEventListener('click', () => { state.termsIndex = 0; renderTerms(); });
     els.btnResetTermsFilter.addEventListener('click', resetTermsFilter);
 
     // Passages
     els.passagesFilterDone.addEventListener('change', () => { state.passagesIndex = 0; renderPassages(); saveData(); });
     els.btnRevealPassage.addEventListener('click', revealPassage);
     els.btnDonePassage.addEventListener('click', () => { updateStreak(); markPassageDone(true); });
     els.btnContinuePassage.addEventListener('click', () => { updateStreak(); markPassageDone(false); });
     els.btnEditPassage.addEventListener('click', () => openModal('passage', getFilteredPassages()[state.passagesIndex]));
     els.btnDeletePassage.addEventListener('click', deletePassage);
     els.btnAddPassage.addEventListener('click', () => openModal('passage'));
     els.btnShufflePassages.addEventListener('click', () => { state.passagesIndex = 0; renderPassages(); });
     els.btnResetPassagesFilter.addEventListener('click', resetPassagesFilter);
      els.passageUserInput.addEventListener('input', () => {
        const list = getFilteredPassages();
        if (list.length === 0) return;
        const item = list[state.passagesIndex];
        item.userInput = els.passageUserInput.value;
        saveData();
      });

     // Q&A
     els.qaFilterMastered.addEventListener('change', () => { state.qaIndex = 0; renderQA(); saveData(); });
     els.qaCategory.addEventListener('change', () => { state.qaIndex = 0; renderQA(); saveData(); });
     els.btnRevealQA.addEventListener('click', revealQA);
     els.btnMasterQA.addEventListener('click', () => { updateStreak(); markQA(true); });
     els.btnAgainQA.addEventListener('click', () => { updateStreak(); markQA(false); });
     els.btnEditQA.addEventListener('click', () => openModal('qa', getFilteredQA()[state.qaIndex]));
     els.btnDeleteQA.addEventListener('click', deleteQA);
     els.btnAddQA.addEventListener('click', () => openModal('qa'));
     els.btnShuffleQA.addEventListener('click', () => { state.qaIndex = 0; renderQA(); });
     els.btnResetQAFilter.addEventListener('click', resetQAFilter);
 
     // Progress
      els.btnExport.addEventListener('click', exportData);
      els.btnImport.addEventListener('click', () => els.importFile.click());
    els.importFile.addEventListener('change', importData);
     els.btnImportContent.addEventListener('click', () => els.importContentFile.click());
     els.importContentFile.addEventListener('change', importContent);
     els.btnReset.addEventListener('click', resetAll);
 
     // Modal
     els.modalClose.addEventListener('click', closeModal);
     els.modalCancel.addEventListener('click', closeModal);
     els.modalSave.addEventListener('click', saveModal);
     els.modal.addEventListener('click', (e) => { if (e.target.classList.contains('modal-backdrop')) closeModal(); });
     document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
   }
 
   function switchTab(tab) {
     els.navItems.forEach((btn) => {
       const active = btn.dataset.tab === tab;
       btn.classList.toggle('is-active', active);
       btn.setAttribute('aria-selected', active ? 'true' : 'false');
     });
     els.panels.forEach((panel) => {
       panel.classList.toggle('is-active', panel.id === `panel-${tab}`);
     });
     if (tab === 'progress') renderProgress();
   }
 
   // -------- Terms --------
   function getFilteredTerms() {
     const hideMastered = els.termsFilterMastered.checked;
     const category = els.termsCategory.value;
     return state.terms.filter((t) => {
       if (hideMastered && t.mastered) return false;
       if (category !== 'all' && t.category !== category) return false;
       return true;
     });
   }
 
   function renderTerms() {
     const list = getFilteredTerms();
     if (list.length === 0) {
       els.termCard.classList.add('is-hidden');
       els.termEmpty.classList.remove('is-hidden');
       return;
     }
     els.termCard.classList.remove('is-hidden');
     els.termEmpty.classList.add('is-hidden');
 
     if (state.termsIndex >= list.length) state.termsIndex = 0;
     const item = list[state.termsIndex];
     const total = list.length;
     const idx = state.termsIndex + 1;
 
     els.termCategory.textContent = item.category;
     els.termCounter.textContent = `${idx} / ${total}`;
 
     termCardRevealed = false;
     currentTermDirection = item.direction === 'both'
       ? (Math.random() < 0.5 ? 'ce' : 'ec')
       : item.direction;
 
     if (currentTermDirection === 'ce') {
       els.termPrompt.textContent = item.term;
       els.termAnswer.innerHTML = `<h4>参考译文</h4><p>${escapeHtml(item.translation)}</p>`;
     } else {
       els.termPrompt.textContent = item.translation;
       els.termAnswer.innerHTML = `<h4>参考译文</h4><p>${escapeHtml(item.term)}</p>`;
     }
 
     updateRevealState(false);
     updateHeaderStats();
     saveData();
   }
 
   function revealTerm() {
     updateStreak();
     termCardRevealed = true;
     updateRevealState(true);
   }
 
   function updateRevealState(revealed) {
     els.termAnswer.classList.toggle('is-hidden', !revealed);
     els.btnRevealTerm.classList.toggle('is-hidden', revealed);
     els.btnMasterTerm.classList.toggle('is-hidden', !revealed);
     els.btnAgainTerm.classList.toggle('is-hidden', !revealed);
   }
 
   function markTerm(mastered) {
     const list = getFilteredTerms();
     if (list.length === 0) return;
     const item = list[state.termsIndex];
     item.mastered = mastered;
     if (mastered) {
       list.splice(state.termsIndex, 1);
       if (state.termsIndex >= list.length) state.termsIndex = 0;
     } else {
       state.termsIndex = (state.termsIndex + 1) % list.length;
     }
     renderTerms();
   }
 
   function deleteTerm() {
     const list = getFilteredTerms();
     if (list.length === 0) return;
     const item = list[state.termsIndex];
     if (!confirm(`确定删除术语“${item.term}”吗？`)) return;
     state.terms = state.terms.filter((t) => t.id !== item.id);
     renderTerms();
   }
 
   function resetTermsFilter() {
     els.termsFilterMastered.checked = false;
     els.termsCategory.value = 'all';
     state.termsIndex = 0;
     renderTerms();
   }
 
   // -------- Passages --------
   function getFilteredPassages() {
     const hideDone = els.passagesFilterDone.checked;
     return state.passages.filter((p) => !(hideDone && p.done));
   }
 
   function renderPassages() {
     const list = getFilteredPassages();
     if (list.length === 0) {
       els.passageCard.classList.add('is-hidden');
       els.passageEmpty.classList.remove('is-hidden');
       return;
     }
     els.passageCard.classList.remove('is-hidden');
     els.passageEmpty.classList.add('is-hidden');
 
     if (state.passagesIndex >= list.length) state.passagesIndex = 0;
     const item = list[state.passagesIndex];
     const total = list.length;
     const idx = state.passagesIndex + 1;
 
     els.passageTitle.textContent = item.title;
     els.passageCounter.textContent = `${idx} / ${total}`;
     els.passageSource.textContent = item.source;
     els.passageReference.innerHTML = `<h4>参考译文 / 纠错参考</h4><p>${escapeHtml(item.reference)}</p>`;
     els.passageUserInput.value = item.userInput || '';
 
     passageCardRevealed = false;
     updatePassageRevealState(false, item.done);
     updateHeaderStats();
     saveData();
   }
 
   function revealPassage() {
     updateStreak();
     passageCardRevealed = true;
     const list = getFilteredPassages();
     const item = list[state.passagesIndex];
     updatePassageRevealState(true, item.done);
   }
 
   function updatePassageRevealState(revealed, done) {
     els.passageReference.classList.toggle('is-hidden', !revealed);
     els.btnRevealPassage.classList.toggle('is-hidden', revealed);
     els.btnDonePassage.classList.toggle('is-hidden', !(revealed && !done));
     els.btnContinuePassage.classList.toggle('is-hidden', !(revealed && done));
   }
 
   function markPassageDone(done) {
     const list = getFilteredPassages();
     if (list.length === 0) return;
     const item = list[state.passagesIndex];
     item.done = done;
     item.userInput = els.passageUserInput.value;
     if (done) {
       list.splice(state.passagesIndex, 1);
       if (state.passagesIndex >= list.length) state.passagesIndex = 0;
     }
     renderPassages();
   }
 
   function deletePassage() {
     const list = getFilteredPassages();
     if (list.length === 0) return;
     const item = list[state.passagesIndex];
     if (!confirm(`确定删除文段“${item.title}”吗？`)) return;
     state.passages = state.passages.filter((p) => p.id !== item.id);
     renderPassages();
   }
 
   function resetPassagesFilter() {
     els.passagesFilterDone.checked = false;
     state.passagesIndex = 0;
     renderPassages();
   }
 
   // -------- Q&A --------
   function getFilteredQA() {
     const hideMastered = els.qaFilterMastered.checked;
     const category = els.qaCategory.value;
     return state.qa.filter((q) => {
       if (hideMastered && q.mastered) return false;
       if (category !== 'all' && q.category !== category) return false;
       return true;
     });
   }
 
   function renderQA() {
     const list = getFilteredQA();
     if (list.length === 0) {
       els.qaCard.classList.add('is-hidden');
       els.qaEmpty.classList.remove('is-hidden');
       return;
     }
     els.qaCard.classList.remove('is-hidden');
     els.qaEmpty.classList.add('is-hidden');
 
     if (state.qaIndex >= list.length) state.qaIndex = 0;
     const item = list[state.qaIndex];
     const total = list.length;
     const idx = state.qaIndex + 1;
 
     els.qaCategoryBadge.textContent = item.category;
     els.qaCounter.textContent = `${idx} / ${total}`;
     els.qaQuestion.textContent = item.question;
     els.qaAnswer.innerHTML = `<h4>参考答案</h4><p>${escapeHtml(item.answer)}</p>`;
 
     qaCardRevealed = false;
     updateQARevealState(false);
     updateHeaderStats();
     saveData();
   }
 
   function revealQA() {
     updateStreak();
     qaCardRevealed = true;
     updateQARevealState(true);
   }
 
   function updateQARevealState(revealed) {
     els.qaAnswer.classList.toggle('is-hidden', !revealed);
     els.btnRevealQA.classList.toggle('is-hidden', revealed);
     els.btnMasterQA.classList.toggle('is-hidden', !revealed);
     els.btnAgainQA.classList.toggle('is-hidden', !revealed);
   }
 
   function markQA(mastered) {
     const list = getFilteredQA();
     if (list.length === 0) return;
     const item = list[state.qaIndex];
     item.mastered = mastered;
     if (mastered) {
       list.splice(state.qaIndex, 1);
       if (state.qaIndex >= list.length) state.qaIndex = 0;
     } else {
       state.qaIndex = (state.qaIndex + 1) % list.length;
     }
     renderQA();
   }
 
   function deleteQA() {
     const list = getFilteredQA();
     if (list.length === 0) return;
     const item = list[state.qaIndex];
     if (!confirm(`确定删除该问题吗？`)) return;
     state.qa = state.qa.filter((q) => q.id !== item.id);
     renderQA();
   }
 
   function resetQAFilter() {
     els.qaFilterMastered.checked = false;
     els.qaCategory.value = 'all';
     state.qaIndex = 0;
     renderQA();
   }
 
   // -------- Progress --------
   function renderProgress() {
     const totalTerms = state.terms.length;
     const masteredTerms = state.terms.filter((t) => t.mastered).length;
     const totalPassages = state.passages.length;
     const donePassages = state.passages.filter((p) => p.done).length;
     const totalQA = state.qa.length;
     const masteredQA = state.qa.filter((q) => q.mastered).length;
 
     els.progressTerms.textContent = totalTerms ? `${Math.round((masteredTerms / totalTerms) * 100)}%` : '0%';
     els.progressPassages.textContent = totalPassages ? `${Math.round((donePassages / totalPassages) * 100)}%` : '0%';
     els.progressQA.textContent = totalQA ? `${Math.round((masteredQA / totalQA) * 100)}%` : '0%';
     els.progressStreak.textContent = String(state.progress.streak || 0);
 
     const categories = collectCategories();
     els.progressByCategory.innerHTML = categories.map((cat) => {
       const termsInCat = state.terms.filter((t) => t.category === cat);
       const qaInCat = state.qa.filter((q) => q.category === cat);
       const masteredInCat = termsInCat.filter((t) => t.mastered).length + qaInCat.filter((q) => q.mastered).length;
       const totalInCat = termsInCat.length + qaInCat.length;
       const pct = totalInCat ? Math.round((masteredInCat / totalInCat) * 100) : 0;
       return `
         <div class="category-row">
           <span class="category-name">${escapeHtml(cat)}</span>
           <div class="category-bar"><div class="category-fill" style="width:${pct}%"></div></div>
           <span class="category-stat">${masteredInCat}/${totalInCat}</span>
         </div>
       `;
     }).join('');
 
     updateHeaderStats();
   }
 
   function collectCategories() {
     const set = new Set();
     state.terms.forEach((t) => set.add(t.category));
     state.qa.forEach((q) => set.add(q.category));
     return Array.from(set).sort();
   }
 
   function updateHeaderStats() {
     const totalTerms = state.terms.length;
     const masteredTerms = state.terms.filter((t) => t.mastered).length;
     const totalPassages = state.passages.length;
     const donePassages = state.passages.filter((p) => p.done).length;
     const totalQA = state.qa.length;
     const masteredQA = state.qa.filter((q) => q.mastered).length;
 
     els.statTerms.textContent = `${masteredTerms}/${totalTerms}`;
     els.statPassages.textContent = `${donePassages}/${totalPassages}`;
     els.statQA.textContent = `${masteredQA}/${totalQA}`;
     els.statStreak.textContent = String(state.progress.streak || 0);
   }
 
   // -------- Data management --------
   function exportData() {
     const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
     const url = URL.createObjectURL(blob);
     const a = document.createElement('a');
     a.href = url;
     a.download = `ruc-hre-workbench-${todayStr()}.json`;
     a.click();
     URL.revokeObjectURL(url);
   }
 
   function importData(e) {
     const file = e.target.files[0];
     if (!file) return;
     const reader = new FileReader();
     reader.onload = (event) => {
       try {
         const imported = JSON.parse(event.target.result);
         if (!imported.terms || !imported.qa) throw new Error('文件格式不正确');
         if (!confirm('导入将覆盖当前所有学习进度和自定义内容。是否继续？')) return;
         state = imported;
         ensureStateShape();
         saveData();
         populateCategorySelects();
         renderAll();
       } catch (err) {
         alert('导入失败：' + err.message);
       }
     };
     reader.readAsText(file);
     e.target.value = '';
   }
 
   function resetAll() {
     if (!confirm('确定重置所有进度和自定义内容吗？此操作不可恢复。')) return;
     state = createInitialState();
     saveData();
     populateCategorySelects();
     renderAll();
   }
 
   // -------- Modal --------
   let modalType = null;
   let modalItem = null;
 
   function openModal(type, item = null) {
     modalType = type;
     modalItem = item;
     const isEdit = !!item;
     els.modal.classList.remove('is-hidden');
 
     if (type === 'term') {
       els.modalTitle.textContent = isEdit ? '编辑术语' : '添加术语';
       els.modalBody.innerHTML = `
         <div class="form-field"><label>术语（中文）</label><input id="m-term" value="${isEdit ? escapeHtml(item.term) : ''}"></div>
         <div class="form-field"><label>翻译（英文）</label><input id="m-translation" value="${isEdit ? escapeHtml(item.translation) : ''}"></div>
         <div class="form-field"><label>分类</label><input id="m-category" value="${isEdit ? escapeHtml(item.category) : '环境经济学'}"><div class="form-hint">可输入新分类或保留已有分类</div></div>
         <div class="form-field"><label>练习方向</label><select id="m-direction"><option value="ce" ${isEdit && item.direction === 'ce' ? 'selected' : ''}>中译英</option><option value="ec" ${isEdit && item.direction === 'ec' ? 'selected' : ''}>英译中</option><option value="both" ${(!isEdit || item.direction === 'both') ? 'selected' : ''}>双向</option></select></div>
       `;
     } else if (type === 'passage') {
       els.modalTitle.textContent = isEdit ? '编辑文段' : '添加文段';
       els.modalBody.innerHTML = `
         <div class="form-field"><label>标题</label><input id="m-title" value="${isEdit ? escapeHtml(item.title) : ''}"></div>
         <div class="form-field"><label>原文</label><textarea id="m-source" rows="4">${isEdit ? escapeHtml(item.source) : ''}</textarea></div>
         <div class="form-field"><label>参考译文 / 纠错参考</label><textarea id="m-reference" rows="4">${isEdit ? escapeHtml(item.reference) : ''}</textarea></div>
       `;
     } else if (type === 'qa') {
       els.modalTitle.textContent = isEdit ? '编辑问题' : '添加问题';
       els.modalBody.innerHTML = `
         <div class="form-field"><label>分类</label><input id="m-category" value="${isEdit ? escapeHtml(item.category) : '环境经济学'}"></div>
         <div class="form-field"><label>问题</label><textarea id="m-question" rows="3">${isEdit ? escapeHtml(item.question) : ''}</textarea></div>
         <div class="form-field"><label>参考答案</label><textarea id="m-answer" rows="5">${isEdit ? escapeHtml(item.answer) : ''}</textarea></div>
       `;
     }
   }
 
   function saveModal() {
     const get = (id) => document.getElementById(id)?.value.trim();
     if (modalType === 'term') {
       const term = get('m-term');
       const translation = get('m-translation');
       const category = get('m-category') || '未分类';
       const direction = document.getElementById('m-direction')?.value || 'both';
       if (!term || !translation) return alert('请填写术语和翻译');
       if (modalItem) {
         modalItem.term = term;
         modalItem.translation = translation;
         modalItem.category = category;
         modalItem.direction = direction;
       } else {
         state.terms.push({ id: 't' + Date.now(), term, translation, direction, category, mastered: false });
       }
     } else if (modalType === 'passage') {
       const title = get('m-title');
       const source = get('m-source');
       const reference = get('m-reference');
       if (!title || !source || !reference) return alert('请填写标题、原文和参考译文');
       if (modalItem) {
         modalItem.title = title;
         modalItem.source = source;
         modalItem.reference = reference;
       } else {
         state.passages.push({ id: 'p' + Date.now(), title, source, reference, done: false });
       }
     } else if (modalType === 'qa') {
       const category = get('m-category') || '未分类';
       const question = get('m-question');
       const answer = get('m-answer');
       if (!question || !answer) return alert('请填写问题和答案');
       if (modalItem) {
         modalItem.category = category;
         modalItem.question = question;
         modalItem.answer = answer;
       } else {
         state.qa.push({ id: 'q' + Date.now(), category, question, answer, mastered: false });
       }
     }
     saveData();
     populateCategorySelects();
     renderAll();
     closeModal();
   }
 
   function closeModal() {
     els.modal.classList.add('is-hidden');
     modalType = null;
     modalItem = null;
   }
 
   function populateCategorySelects() {
     const cats = collectCategories();
     const termVal = els.termsCategory.value;
     const qaVal = els.qaCategory.value;
     els.termsCategory.innerHTML = '<option value="all">全部分类</option>' + cats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
     els.qaCategory.innerHTML = '<option value="all">全部分类</option>' + cats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
     if ([...els.termsCategory.options].some((o) => o.value === termVal)) els.termsCategory.value = termVal;
     if ([...els.qaCategory.options].some((o) => o.value === qaVal)) els.qaCategory.value = qaVal;
   }
 
   function renderAll() {
     renderTerms();
     renderPassages();
     renderQA();
     renderProgress();
   }
 
   function escapeHtml(str) {
     return String(str).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
   }
 
   function mergeItems(arr, target, defaults, prefix, counts) {
     if (!Array.isArray(arr)) return;
     arr.forEach((item) => {
       const payload = { ...defaults, ...item };
       if (!payload.id) {
         payload.id = prefix + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
       }
       const existing = target.find((x) => x.id === payload.id);
       if (existing) {
         Object.assign(existing, payload);
         counts.updated++;
       } else {
         target.push(payload);
         counts.added++;
       }
     });
   }

   function importContent(e) {
     const file = e.target.files[0];
     if (!file) return;
     const reader = new FileReader();
     reader.onload = (event) => {
       try {
         const data = JSON.parse(event.target.result);
         const counts = { added: 0, updated: 0 };
         mergeItems(data.terms, state.terms, { mastered: false, direction: 'both' }, 't', counts);
         mergeItems(data.passages, state.passages, { done: false, userInput: '' }, 'p', counts);
         mergeItems(data.qa, state.qa, { mastered: false }, 'q', counts);
         saveData();
         populateCategorySelects();
         renderAll();
         alert('导入完成：新增 ' + counts.added + ' 条，更新 ' + counts.updated + ' 条。');
       } catch (err) {
         alert('导入自定义内容失败：' + err.message);
       }
     };
     reader.readAsText(file);
     e.target.value = '';
   }

   document.addEventListener('DOMContentLoaded', init);
 })();
