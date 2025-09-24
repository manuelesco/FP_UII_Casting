document.addEventListener('DOMContentLoaded', () => {
    // --- Referencias a Elementos del DOM ---
    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const coverPage = document.getElementById('cover-page');
    const appContainer = document.getElementById('app-container');
    const summaryContainer = document.getElementById('summary-container');
    
    const scoreDisplay = document.getElementById('score');
    const timerDisplay = document.getElementById('timer');
    const progressBar = document.getElementById('progress-bar');
    const questionCounterDisplay = document.getElementById('question-counter');
    const questionTextDisplay = document.getElementById('question-text');
    const optionsContainer = document.getElementById('options-container');

    const finalScoreDisplay = document.getElementById('final-score');
    const errorSummaryList = document.getElementById('error-summary-list');

    // --- Constantes y Estado del Juego ---
    const TOTAL_QUESTIONS_PER_ATTEMPT = 10;
    const TOTAL_QUESTIONS_TO_GENERATE = 100;

    let allGeneratedQuestions = [];
    let currentAttemptQuestions = [];
    let currentQuestionIndex = 0;
    let score = 0;
    let timer;
    let timeElapsed = 0;
    let userErrors = [];

    // --- GENERADOR DE PREGuntas SOBRE CASTING (ACTUALIZADO) ---

    const intVars = ['i', 'j', 'k', 'num', 'valor', 'edad'];
    const floatVars = ['f', 'g', 'h', 'promedio', 'total'];
    const doubleVars = ['d', 'e', 'resultado', 'pi', 'exacto'];
    const charVars = ['c', 'letra', 'opcion', 'inicial'];

    const getRandomVar = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const getRandomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

    /**
     * Genera una pregunta de casting con mayor variedad y respuestas precisas.
     */
    function generateCastingQuestion() {
        const type = getRandomInt(1, 10); // 10 escenarios para máxima variedad
        let question, answer, options;

        let iv1 = getRandomVar(intVars), iv2 = getRandomVar(intVars);
        let fv1 = getRandomVar(floatVars);
        let dv1 = getRandomVar(doubleVars);
        let cv1 = getRandomVar(charVars);
        while (iv1 === iv2) iv2 = getRandomVar(intVars);

        switch (type) {
            case 1: // int + float asignado a double
                question = `int ${iv1} = ${getRandomInt(5, 15)};\nfloat ${fv1} = ${getRandomInt(2, 5)}.5f;\ndouble ${dv1} = ${iv1} + ${fv1};`;
                answer = `Implícito: '${iv1}' (int) se promueve a float para la suma. El resultado (float) se promueve a double para la asignación.`;
                options = [answer, `Implícito: '${iv1}' (int) y '${fv1}' (float) se promueven directamente a double.`, `Explícito: se necesita un cast (double) para realizar la operación.`, `Implícito: '${fv1}' (float) se convierte a int para la suma.`];
                break;

            case 2: // double asignado a int (Truncamiento)
                question = `double ${dv1} = ${getRandomInt(50, 100)}.789;\nint ${iv1} = ${dv1};`;
                answer = `Implícito: el valor de '${dv1}' (double) se trunca (pierde decimales) al convertirse a int para la asignación.`;
                options = [answer, `Implícito: el valor de '${dv1}' (double) se redondea al int más cercano.`, `Implícito: '${iv1}' (int) se promueve a double para igualar los tipos.`, "Error de compilación: no se puede asignar un double a un int."];
                break;
            
            case 3: // División de enteros asignada a float (Caso "trampa")
                question = `int ${iv1} = 13;\nint ${iv2} = 5;\nfloat ${fv1} = ${iv1} / ${iv2};`;
                answer = `Implícito: el resultado de la división entera (2) se convierte a float (2.0f) para la asignación.`;
                options = [answer, `Implícito: '${iv1}' (int) y '${iv2}' (int) se promueven a float para realizar una división decimal.`, `Explícito: se requiere (float) para que la operación funcione.`, "No ocurre ningún casting, el resultado es 2.6f."];
                break;

            case 4: // División correcta con casting explícito
                question = `int ${iv1} = 13;\nint ${iv2} = 5;\nfloat ${fv1} = (float)${iv1} / ${iv2};`;
                answer = `Explícito: '${iv1}' (int) se convierte a float. Implícito: '${iv2}' (int) se promueve a float para la división.`;
                options = [answer, `Explícito: solo '${iv1}' se convierte a float, el resultado es 2.0f.`, `Implícito: el resultado de la división entera se convierte a float.`, `Explícito: '${iv1}' y '${iv2}' deben convertirse a float explícitamente.`];
                break;

            case 5: // Promoción de char a int
                question = `char ${cv1} = 'A'; // (Valor ASCII 65)\nint ${iv1} = ${cv1} + 10;`;
                answer = `Implícito: el valor de '${cv1}' (char) se promueve a int (65) para realizar la suma.`;
                options = [answer, `Implícito: el número 10 se convierte a char para la suma.`, `Error de compilación: no se pueden sumar los tipos char e int.`, `No ocurre ningún casting.`];
                break;

            case 6: // char + float
                question = `char ${cv1} = 'B'; // (Valor ASCII 66)\nfloat ${fv1} = 1.5f;\nfloat resultado = ${cv1} * ${fv1};`;
                answer = `Implícito: '${cv1}' (char) se promueve a int, y luego a float para la multiplicación.`;
                options = [answer, `Implícito: '${fv1}' (float) se trunca a int para poder multiplicarse con el char.`, `No ocurre ningún casting, C multiplica los bits directamente.`, `Error de compilación: char y float son incompatibles.`];
                break;
            
            case 7: // Asignación de float a double (Promoción simple)
                question = `float ${fv1} = 123.45f;\ndouble ${dv1} = ${fv1};`;
                answer = `Implícito: el valor de '${fv1}' (float) se promueve a double para la asignación. No hay pérdida de datos.`;
                options = [answer, `Implícito: el valor de '${dv1}' (double) se convierte a float.`, `No ocurre ningún casting, son tipos de punto flotante compatibles.`, `Se necesita un cast explícito (double) para la asignación.`];
                break;

            case 8: // Casting en argumentos de función (Promoción)
                question = `void procesar(float dato);\n\nint main() {\n  int ${iv1} = 15;\n  procesar(${iv1});\n}`;
                answer = `Implícito: el argumento '${iv1}' (int) se convierte a float para coincidir con el tipo del parámetro 'dato'.`;
                options = [answer, `Implícito: el parámetro 'dato' (float) se convierte a int.`, `Se necesita un cast explícito: procesar((float)${iv1});`, `No ocurre ningún casting si el valor cabe en el tipo.`];
                break;

            case 9: // Casting en argumentos de función (Truncamiento)
                question = `void registrar(int codigo);\n\nint main() {\n  double ${dv1} = 101.8;\n  registrar(${dv1});\n}`;
                answer = `Implícito: el argumento '${dv1}' (double) se trunca a int para coincidir con el tipo del parámetro 'codigo'.`;
                options = [answer, `Implícito: el parámetro 'codigo' (int) se promueve a double.`, `El valor de '${dv1}' se redondea a 102 antes de pasarlo.`, `Error de compilación por tipos incompatibles.`];
                break;

            case 10: // Sin Casting (Control)
            default:
                question = `int ${iv1} = ${getRandomInt(10, 20)};\nint ${iv2} = ${getRandomInt(2, 5)};\nint resultado = ${iv1} * ${iv2};`;
                answer = "No ocurre ningún casting, la operación y asignación es entre tipos iguales (int).";
                options = [answer, `Implícito: 'resultado' se convierte a int en la asignación.`, `Explícito: los operandos se convierten a int por seguridad.`, `Implícito: '${iv1}' se promueve a un tipo mayor para la multiplicación.`];
                break;
        }
        return { question, options: shuffleArray(options), answer };
    }


    function generateAllQuestions() {
        const questions = new Set();
        while (questions.size < TOTAL_QUESTIONS_TO_GENERATE) {
            const newQ = generateCastingQuestion();
            questions.add(JSON.stringify(newQ));
        }
        allGeneratedQuestions = Array.from(questions).map(q => JSON.parse(q));
    }


    // --- Lógica Principal del Quiz (sin cambios) ---

    function startQuiz() {
        coverPage.classList.remove('cover-full');
        coverPage.classList.add('cover-shrunk');
        startBtn.classList.add('hidden');
        appContainer.classList.remove('hidden');
        summaryContainer.classList.add('hidden');
        
        score = 0;
        currentQuestionIndex = 0;
        userErrors = [];
        scoreDisplay.innerText = score;

        currentAttemptQuestions = getRandomQuestions(allGeneratedQuestions, TOTAL_QUESTIONS_PER_ATTEMPT);
        showQuestion();
        startTimer();
        updateProgressBar();
    }

    function showQuestion() {
        resetState();
        const questionData = currentAttemptQuestions[currentQuestionIndex];
        questionCounterDisplay.innerText = `Pregunta ${currentQuestionIndex + 1} de ${TOTAL_QUESTIONS_PER_ATTEMPT}`;
        questionTextDisplay.innerHTML = `<pre><code>${questionData.question}</code></pre>`;

        questionData.options.forEach(option => {
            const button = document.createElement('button');
            button.innerText = option;
            button.classList.add('option-btn');
            button.addEventListener('click', () => selectAnswer(option, questionData.answer));
            optionsContainer.appendChild(button);
        });
    }

    function selectAnswer(selectedOption, correctAnswer) {
        const isCorrect = selectedOption === correctAnswer;
        
        if (isCorrect) {
            score += 10;
            scoreDisplay.innerText = score;
        } else {
            userErrors.push({
                question: currentAttemptQuestions[currentQuestionIndex],
                userAnswer: selectedOption
            });
        }
        
        Array.from(optionsContainer.children).forEach(button => {
            button.disabled = true;
            if (button.innerText === correctAnswer) {
                button.classList.add('correct');
            } else if (button.innerText === selectedOption) {
                button.classList.add('incorrect');
            }
        });

        setTimeout(() => {
            currentQuestionIndex++;
            if (currentQuestionIndex < TOTAL_QUESTIONS_PER_ATTEMPT) {
                showQuestion();
                updateProgressBar();
            } else {
                endQuiz();
            }
        }, 1500);
    }
    
    function endQuiz() {
        clearInterval(timer);
        appContainer.classList.add('hidden');
        summaryContainer.classList.remove('hidden');
        finalScoreDisplay.innerText = score;
        showErrorSummary();
    }

    function showErrorSummary() {
        errorSummaryList.innerHTML = '';
        if (userErrors.length === 0) {
            errorSummaryList.innerHTML = '<li>¡Felicidades! No cometiste ningún error.</li>';
        } else {
            userErrors.forEach(error => {
                const li = document.createElement('li');
                li.innerHTML = `
                    <p>En el código:</p>
                    <pre><code>${error.question.question}</code></pre>
                    <p>Tu respuesta: <span class="user-answer">${error.userAnswer}</span></p> 
                    <p>Respuesta correcta: <span class="correct-answer">${error.question.answer}</span></p>
                `;
                errorSummaryList.appendChild(li);
            });
        }
    }

    // --- Funciones de Utilidad ---

    function resetState() {
        while (optionsContainer.firstChild) {
            optionsContainer.removeChild(optionsContainer.firstChild);
        }
    }

    function updateProgressBar() {
        const progressPercent = (currentQuestionIndex / TOTAL_QUESTIONS_PER_ATTEMPT) * 100;
        progressBar.style.width = `${progressPercent}%`;
    }

    function startTimer() {
        clearInterval(timer);
        timeElapsed = 0;
        timerDisplay.innerText = timeElapsed;
        timer = setInterval(() => {
            timeElapsed++;
            timerDisplay.innerText = timeElapsed;
        }, 1000);
    }
    
    const shuffleArray = (array) => array.sort(() => Math.random() - 0.5);
    const getRandomQuestions = (sourceArray, numItems) => shuffleArray([...sourceArray]).slice(0, numItems);
    
    // --- Inicialización ---
    generateAllQuestions();
    startBtn.addEventListener('click', startQuiz);
    restartBtn.addEventListener('click', startQuiz);
});