// ===== Quiz Application State =====
const quizState = {
    currentQuestionIndex: 0,
    userAnswers: [],
    score: 0,
    quizStarted: false,
    quizEnded: false,
    questions: [],
    timeLeft: 600, // 10 minutes in seconds
    timerInterval: null,
    shuffledQuestions: [],
    attempts: []
};

// ===== DOM Elements =====
const startScreen = document.getElementById('startScreen');
const quizScreen = document.getElementById('quizScreen');
const endScreen = document.getElementById('endScreen');
const reviewScreen = document.getElementById('reviewScreen');
const darkModeToggle = document.getElementById('darkModeToggle');
const startBtn = document.getElementById('startBtn');
const retakeBtn = document.getElementById('retakeBtn');
const reviewBtn = document.getElementById('reviewBtn');
const backBtn = document.getElementById('backBtn');
const questionText = document.getElementById('questionText');
const optionsContainer = document.getElementById('optionsContainer');
const timer = document.getElementById('timer');
const scoreDisplay = document.getElementById('scoreDisplay');
const progressFill = document.getElementById('progressFill');
const questionCounter = document.getElementById('questionCounter');
const totalQuestionsCounter = document.getElementById('totalQuestionsCounter');
const finalScore = document.getElementById('finalScore');
const maxScore = document.getElementById('maxScore');
const scorePercentage = document.getElementById('scorePercentage');
const scoreMessage = document.getElementById('scoreMessage');
const quizSummary = document.getElementById('quizSummary');
const historyList = document.getElementById('historyList');
const reviewContent = document.getElementById('reviewContent');
const totalQuestions = document.getElementById('totalQuestions');
const timeLimit = document.getElementById('timeLimit');
const totalQuestionsCounter2 = document.getElementById('totalQuestionsCounter');

// ===== Utility Functions =====

/**
 * Shuffle array using Fisher-Yates algorithm
 */
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

/**
 * Initialize dark mode from localStorage
 */
function initializeDarkMode() {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        darkModeToggle.textContent = '☀️';
    } else {
        darkModeToggle.textContent = '🌙';
    }
}

/**
 * Toggle dark mode
 */
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDarkMode);
    darkModeToggle.textContent = isDarkMode ? '☀️' : '🌙';
}

/**
 * Format time from seconds to MM:SS
 */
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Update progress bar
 */
function updateProgress() {
    const progress = ((quizState.currentQuestionIndex + 1) / quizState.shuffledQuestions.length) * 100;
    progressFill.style.width = `${progress}%`;
    questionCounter.textContent = quizState.currentQuestionIndex + 1;
    totalQuestionsCounter.textContent = quizState.shuffledQuestions.length;
}

/**
 * Start the quiz timer
 */
function startTimer() {
    quizState.timeLeft = 600; // 10 minutes
    updateTimerDisplay();
    
    quizState.timerInterval = setInterval(() => {
        quizState.timeLeft--;
        updateTimerDisplay();
        
        if (quizState.timeLeft <= 0) {
            clearInterval(quizState.timerInterval);
            endQuiz('Time is up!');
        }
    }, 1000);
}

/**
 * Update timer display with color warnings
 */
function updateTimerDisplay() {
    timer.textContent = formatTime(quizState.timeLeft);
    timer.classList.remove('warning', 'danger');
    
    if (quizState.timeLeft <= 30) {
        timer.classList.add('danger');
    } else if (quizState.timeLeft <= 120) {
        timer.classList.add('warning');
    }
}

/**
 * Display current question and options
 */
function displayQuestion() {
    const currentQuestion = quizState.shuffledQuestions[quizState.currentQuestionIndex];
    questionText.textContent = currentQuestion.question;
    
    // Shuffle options while keeping track of correct answer
    const originalOptions = currentQuestion.options.map((option, index) => ({
        text: option,
        originalIndex: index
    }));
    
    const shuffledOptions = shuffleArray(originalOptions);
    
    // Store the new correct index after shuffling
    const newCorrectIndex = shuffledOptions.findIndex(
        opt => opt.originalIndex === currentQuestion.correct
    );
    currentQuestion.shuffledCorrect = newCorrectIndex;
    
    optionsContainer.innerHTML = '';
    
    shuffledOptions.forEach((option, index) => {
        const button = document.createElement('button');
        button.className = 'option-btn';
        button.textContent = option.text;
        button.dataset.index = index;
        button.onclick = () => selectAnswer(index);
        
        // Check if user has already answered this question
        if (quizState.userAnswers[quizState.currentQuestionIndex] !== undefined) {
            button.disabled = true;
            const userAnswerIndex = quizState.userAnswers[quizState.currentQuestionIndex];
            
            if (index === currentQuestion.shuffledCorrect) {
                button.classList.add('correct');
            }
            if (index === userAnswerIndex && index !== currentQuestion.shuffledCorrect) {
                button.classList.add('wrong');
            }
        }
        
        optionsContainer.appendChild(button);
    });
    
    updateProgress();
}

/**
 * Handle answer selection
 */
function selectAnswer(selectedIndex) {
    const currentQuestion = quizState.shuffledQuestions[quizState.currentQuestionIndex];
    const isCorrect = selectedIndex === currentQuestion.shuffledCorrect;
    
    // Store user answer
    quizState.userAnswers[quizState.currentQuestionIndex] = selectedIndex;
    
    // Update score
    if (isCorrect) {
        quizState.score++;
    }
    
    scoreDisplay.textContent = quizState.score;
    
    // Show feedback
    const buttons = document.querySelectorAll('.option-btn');
    buttons.forEach((button, index) => {
        button.disabled = true;
        
        if (index === currentQuestion.shuffledCorrect) {
            button.classList.add('correct');
        }
        
        if (index === selectedIndex && !isCorrect) {
            button.classList.add('wrong');
        }
    });
    
    // Move to next question or end quiz
    setTimeout(() => {
        if (quizState.currentQuestionIndex < quizState.shuffledQuestions.length - 1) {
            quizState.currentQuestionIndex++;
            displayQuestion();
        } else {
            endQuiz();
        }
    }, 1500);
}

/**
 * Start the quiz
 */
function startQuiz() {
    // Copy quiz data from global and shuffle
    quizState.shuffledQuestions = shuffleArray(quizData);
    quizState.currentQuestionIndex = 0;
    quizState.userAnswers = [];
    quizState.score = 0;
    quizState.quizStarted = true;
    quizState.quizEnded = false;
    
    // Update UI
    totalQuestionsCounter.textContent = quizState.shuffledQuestions.length;
    maxScore.textContent = quizState.shuffledQuestions.length;
    scoreDisplay.textContent = '0';
    
    // Switch screens
    startScreen.classList.remove('active');
    quizScreen.classList.add('active');
    
    // Start timer and display first question
    startTimer();
    displayQuestion();
}

/**
 * End the quiz
 */
function endQuiz(timeoutMessage = null) {
    quizState.quizEnded = true;
    clearInterval(quizState.timerInterval);
    
    // Save attempt to history
    const attempt = {
        score: quizState.score,
        total: quizState.shuffledQuestions.length,
        timestamp: new Date().toLocaleString(),
        answers: [...quizState.userAnswers],
        questions: quizState.shuffledQuestions
    };
    
    quizState.attempts.push(attempt);
    localStorage.setItem('quizAttempts', JSON.stringify(quizState.attempts));
    
    // Calculate results
    const percentage = Math.round((quizState.score / quizState.shuffledQuestions.length) * 100);
    
    // Determine message based on score
    let message = '';
    if (percentage === 100) {
        message = '🎉 Perfect Score! Outstanding!';
    } else if (percentage >= 80) {
        message = '🌟 Excellent! Great job!';
    } else if (percentage >= 60) {
        message = '👍 Good! Keep practicing!';
    } else if (percentage >= 40) {
        message = '💪 Not bad! Keep improving!';
    } else {
        message = '📚 Time to study more!';
    }
    
    if (timeoutMessage) {
        message = timeoutMessage;
    }
    
    // Update end screen
    finalScore.textContent = quizState.score;
    scorePercentage.textContent = `${percentage}%`;
    scoreMessage.textContent = message;
    
    // Generate summary
    generateSummary();
    
    // Load and display history
    loadHistory();
    
    // Switch screens
    quizScreen.classList.remove('active');
    endScreen.classList.add('active');
}

/**
 * Generate quiz summary
 */
function generateSummary() {
    quizSummary.innerHTML = '';
    
    quizState.shuffledQuestions.forEach((question, index) => {
        const userAnswer = quizState.userAnswers[index];
        const isCorrect = userAnswer === question.shuffledCorrect;
        
        const summaryItem = document.createElement('div');
        summaryItem.className = 'summary-item';
        
        const indicator = document.createElement('div');
        indicator.className = `summary-indicator ${isCorrect ? 'correct' : 'wrong'}`;
        indicator.textContent = isCorrect ? '✓' : '✗';
        
        const text = document.createElement('div');
        text.className = 'summary-text';
        text.innerHTML = `
            <strong>Q${index + 1}: ${question.question}</strong><br>
            <span class="summary-answer">Your answer: ${question.options[userAnswer]}</span>
        `;
        
        if (!isCorrect) {
            text.innerHTML += `<br><span class="summary-answer" style="color: var(--success);">Correct: ${question.options[question.correct]}</span>`;
        }
        
        summaryItem.appendChild(indicator);
        summaryItem.appendChild(text);
        quizSummary.appendChild(summaryItem);
    });
}

/**
 * Load quiz history from localStorage
 */
function loadHistory() {
    const attemptsJson = localStorage.getItem('quizAttempts');
    const attempts = attemptsJson ? JSON.parse(attemptsJson) : [];
    quizState.attempts = attempts;
    
    historyList.innerHTML = '';
    
    if (attempts.length === 0) {
        historyList.innerHTML = '<div class="empty-state">No previous attempts yet.</div>';
        return;
    }
    
    // Show last 5 attempts
    attempts.slice(-5).reverse().forEach(attempt => {
        const percentage = Math.round((attempt.score / attempt.total) * 100);
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div>
                <div class="history-score">${attempt.score}/${attempt.total} (${percentage}%)</div>
                <div class="history-time">${attempt.timestamp}</div>
            </div>
        `;
        historyList.appendChild(historyItem);
    });
}

/**
 * Retake the quiz
 */
function retakeQuiz() {
    reviewScreen.classList.remove('active');
    endScreen.classList.remove('active');
    startScreen.classList.add('active');
}

/**
 * Show review screen
 */
function showReview() {
    reviewContent.innerHTML = '';
    
    quizState.shuffledQuestions.forEach((question, index) => {
        const userAnswer = quizState.userAnswers[index];
        const isCorrect = userAnswer === question.shuffledCorrect;
        
        const reviewItem = document.createElement('div');
        reviewItem.className = `review-item ${isCorrect ? 'correct' : 'wrong'}`;
        
        reviewItem.innerHTML = `
            <div class="review-question">Q${index + 1}: ${question.question}</div>
            <div class="review-answer-item user-answer">
                <span class="answer-label">Your Answer:</span>
                ${question.options[userAnswer]}
            </div>
        `;
        
        if (!isCorrect) {
            reviewItem.innerHTML += `
                <div class="review-answer-item correct-answer">
                    <span class="answer-label">Correct Answer:</span>
                    ${question.options[question.correct]}
                </div>
            `;
        }
        
        reviewContent.appendChild(reviewItem);
    });
    
    endScreen.classList.remove('active');
    reviewScreen.classList.add('active');
}

/**
 * Back to end screen from review
 */
function backFromReview() {
    reviewScreen.classList.remove('active');
    endScreen.classList.add('active');
}

/**
 * Load quiz attempts from localStorage on page load
 */
function initializeApp() {
    const attemptsJson = localStorage.getItem('quizAttempts');
    if (attemptsJson) {
        quizState.attempts = JSON.parse(attemptsJson);
    }
    
    initializeDarkMode();
}

// ===== Event Listeners =====
startBtn.addEventListener('click', startQuiz);
retakeBtn.addEventListener('click', retakeQuiz);
reviewBtn.addEventListener('click', showReview);
backBtn.addEventListener('click', backFromReview);
darkModeToggle.addEventListener('click', toggleDarkMode);

// Initialize app on load
window.addEventListener('DOMContentLoaded', initializeApp);

// Prevent accidental navigation away from quiz
window.addEventListener('beforeunload', (e) => {
    if (quizState.quizStarted && !quizState.quizEnded) {
        e.preventDefault();
        e.returnValue = '';
    }
});
