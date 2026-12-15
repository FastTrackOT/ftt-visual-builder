<!-- AI VISUAL GENERATOR & LARGE REVIEW MODAL -->
  <div id="ftt-ai-modal" class="ftt-modal-overlay" style="display:none;">
    <div class="ftt-modal-box" style="max-width:520px;">
      <div class="ftt-between-row">
        <h3 id="ftt-ai-modal-title" style="font-family:var(--ftt-font-heading); font-weight:700; margin:0; color:var(--ftt-dark-green);">Create Picture</h3>
        <button type="button" class="ftt-modal-close" aria-label="Close" onclick="fttCloseAiModal()">&times;</button>
      </div>

      <!-- Stage 1: Prompt Input -->
      <div id="ftt-ai-prompt-stage">
        <p style="font-size:14px; color:var(--ftt-charcoal); margin:8px 0 12px;">Describe what you want to see. Your picture is saved to the Photo Library once approved.</p>
        <input type="text" id="ftt-ai-prompt" class="ftt-input" placeholder="e.g. person brushing teeth at sink" />
        <div id="ftt-ai-status" style="font-size:13px; font-weight:700; color:var(--ftt-teal); margin-top:10px; display:none;"></div>
        <div style="display:flex; gap:10px; margin-top:16px;">
          <button type="button" id="ftt-ai-run-btn" class="ftt-btn" style="flex:1;" onclick="fttRunAiGeneration(false)">Create</button>
          <button type="button" class="ftt-btn-white" onclick="fttCloseAiModal()">Cancel</button>
        </div>
      </div>

      <!-- Stage 2: Large Image Preview + Thumbs Up / Thumbs Down + Optional Comment -->
      <div id="ftt-ai-review-stage" style="display:none; flex-direction:column; gap:12px; margin-top:10px;">
        <div style="width:100%; max-width:340px; aspect-ratio:1/1; margin:0 auto; border:1px solid var(--ftt-border); border-radius:var(--ftt-radius-card); background:var(--ftt-calm-blue); overflow:hidden; display:flex; align-items:center; justify-content:center;">
          <img id="ftt-ai-review-img" src="" alt="Generated picture preview" style="width:100%; height:100%; object-fit:contain;" />
        </div>
        <div>
          <label for="ftt-ai-feedback-comment" style="font-size:13px;">Comments (Optional)</label>
          <input type="text" id="ftt-ai-feedback-comment" class="ftt-input" placeholder="e.g. Clear and simple, or explain what looks wrong..." />
        </div>
        <div id="ftt-ai-review-status" style="font-size:13px; font-weight:700; color:var(--ftt-teal); display:none;"></div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button type="button" id="ftt-ai-approve-btn" class="ftt-btn" style="flex:1;" onclick="fttSubmitImageReview(true)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
            <span>Approve</span>
          </button>
          <button type="button" id="ftt-ai-deny-btn" class="ftt-btn-danger" style="flex:1;" onclick="fttSubmitImageReview(false)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/></svg>
            <span>Deny</span>
          </button>
        </div>
      </div>
    </div>
  </div>
