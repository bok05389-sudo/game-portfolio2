document.addEventListener('DOMContentLoaded', () => {
    const settingsBtn = document.getElementById('settings-btn');
    const settingsModal = document.getElementById('settings-modal');
    const closeSettings = document.getElementById('close-settings');

    // 打开设置弹窗
    settingsBtn.addEventListener('click', () => {
        settingsModal.classList.remove('hidden');
    });

    // 关闭设置弹窗
    closeSettings.addEventListener('click', () => {
        settingsModal.classList.add('hidden');
    });

    // 点击外部区域关闭弹窗
    settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            settingsModal.classList.add('hidden');
        }
    });
});
