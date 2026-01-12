// ChatEXAONE 인터랙션 스크립트

// 채팅 입력 애니메이션
const chatInputs = document.querySelectorAll('.chat-input');
const inputContainers = document.querySelectorAll('.input-container');

chatInputs.forEach((chatInput, index) => {
    const inputContainer = inputContainers[index] || inputContainers[0];
    
    chatInput.addEventListener('focus', () => {
        inputContainer.style.boxShadow = '0 4px 24px rgba(189, 0, 0, 0.12)';
        inputContainer.style.borderColor = '#bd0000';
    });

    chatInput.addEventListener('blur', () => {
        inputContainer.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
    });
});

// Note: Enter key handling is done in llm-integration.js

// 기능 카드 클릭 이벤트
const featureCards = document.querySelectorAll('.feature-card');
featureCards.forEach(card => {
    card.addEventListener('click', () => {
        const featureName = card.querySelector('.feature-name').textContent;
        console.log('선택된 기능:', featureName);
        // 여기에 기능별 동작 추가
    });
});

// 스레드 아이템 클릭 이벤트
const threadItems = document.querySelectorAll('.thread-item');
threadItems.forEach(item => {
    item.addEventListener('click', function() {
        // 모든 아이템의 active 클래스 제거
        threadItems.forEach(i => i.classList.remove('active'));
        // 클릭된 아이템에 active 클래스 추가
        this.classList.add('active');
        console.log('선택된 스레드:', this.textContent);
    });
});

// 탭 전환
const tabs = document.querySelectorAll('.tab');
tabs.forEach(tab => {
    tab.addEventListener('click', function() {
        tabs.forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        console.log('선택된 탭:', this.textContent.trim());
    });
});

// New Thread 버튼
const newThreadBtn = document.querySelector('.new-thread-btn');
newThreadBtn.addEventListener('click', () => {
    console.log('새 스레드 시작');
    chatInput.focus();
});

// 모바일 사이드바 토글 (반응형)
let sidebarToggle = null;

function createMobileSidebarToggle() {
    if (window.innerWidth <= 768 && !sidebarToggle) {
        sidebarToggle = document.createElement('button');
        sidebarToggle.className = 'mobile-sidebar-toggle';
        sidebarToggle.innerHTML = `
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
        `;
        document.querySelector('.main-content').prepend(sidebarToggle);
        
        // 모바일 토글 스타일 추가
        const style = document.createElement('style');
        style.textContent = `
            .mobile-sidebar-toggle {
                position: fixed;
                top: 20px;
                left: 20px;
                z-index: 1001;
                background: white;
                border: none;
                border-radius: 12px;
                padding: 12px;
                box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
                cursor: pointer;
                display: none;
            }
            
            @media (max-width: 768px) {
                .mobile-sidebar-toggle {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
            }
            
            .sidebar-overlay {
                display: none;
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
                z-index: 999;
            }
            
            .sidebar-overlay.active {
                display: block;
            }
        `;
        document.head.appendChild(style);
        
        // 오버레이 생성
        const overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        document.body.appendChild(overlay);
        
        const sidebar = document.querySelector('.sidebar');
        
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.add('open');
            overlay.classList.add('active');
        });
        
        overlay.addEventListener('click', () => {
            sidebar.classList.remove('open');
            overlay.classList.remove('active');
        });
    }
}

// 초기 로드 및 리사이즈 시 체크
createMobileSidebarToggle();
window.addEventListener('resize', createMobileSidebarToggle);

// 페이지 로드 애니메이션
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.3s';
        document.body.style.opacity = '1';
    }, 100);
});

// 크리스마스 이스터에그 (눈 내리는 효과)
function createSnowflake() {
    const snowflake = document.createElement('div');
    snowflake.innerHTML = '❄️';
    snowflake.style.position = 'fixed';
    snowflake.style.top = '-20px';
    snowflake.style.left = Math.random() * window.innerWidth + 'px';
    snowflake.style.fontSize = Math.random() * 10 + 10 + 'px';
    snowflake.style.opacity = Math.random();
    snowflake.style.zIndex = '9999';
    snowflake.style.pointerEvents = 'none';
    snowflake.style.userSelect = 'none';
    
    document.body.appendChild(snowflake);
    
    const duration = Math.random() * 3 + 2;
    const drift = (Math.random() - 0.5) * 100;
    
    snowflake.animate([
        { transform: 'translateY(0) translateX(0) rotate(0deg)', opacity: Math.random() },
        { transform: `translateY(${window.innerHeight + 20}px) translateX(${drift}px) rotate(360deg)`, opacity: 0 }
    ], {
        duration: duration * 1000,
        easing: 'linear'
    }).onfinish = () => snowflake.remove();
}

// 크리스마스 시즌에만 눈 내리기 (12월)
const currentMonth = new Date().getMonth();
if (currentMonth === 11) { // 12월 (0-based)
    setInterval(createSnowflake, 300);
}

console.log('%c🎄 ChatEXAONE Beta 🎄', 'font-size: 24px; color: #10b981; font-weight: bold;');
console.log('%c안녕하세요! ChatEXAONE에 오신 것을 환영합니다.', 'font-size: 14px; color: #4a5568;');

