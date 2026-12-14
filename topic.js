
/* =========================================
   SENIOR CYCLE MATHS
   Shared Topic Page Functionality
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    initialisePracticeFilters();

    initialiseTopicNavigation();

    initialiseAnswerChecking();

    initialiseWorkedSolutions();

    initialiseFactorialCalculators();

});


/* =========================================
   1. PRACTICE QUESTION FILTERING
========================================= */

function initialisePracticeFilters() {

    const practiceSection = document.getElementById("practice");

    if (!practiceSection) return;

    const filterButtons =
        practiceSection.querySelectorAll(".filter-button");

    const questions =
        practiceSection.querySelectorAll(".practice-question");

    filterButtons.forEach(button => {

        button.addEventListener("click", function () {

            const selectedLevel = button.dataset.filter;

            filterButtons.forEach(btn => {

                btn.classList.remove("active");

                btn.setAttribute("aria-pressed", "false");

            });

            button.classList.add("active");

            button.setAttribute("aria-pressed", "true");

            questions.forEach(question => {

                const questionLevel =
                    question.dataset.level || "both";

                question.hidden = !(
                    selectedLevel === "all" ||
                    questionLevel === selectedLevel ||
                    questionLevel === "both"
                );

            });

        });

    });

}


/* =========================================
   2. ACTIVE SIDEBAR NAVIGATION
========================================= */

function initialiseTopicNavigation() {

    const navigationLinks =
        document.querySelectorAll(".topic-contents a");

    const sections =
        document.querySelectorAll(".topic-section[id]");

    if (!navigationLinks.length || !sections.length) return;


    function setActiveSection(sectionId) {

        navigationLinks.forEach(link => {

            const isActive =
                link.getAttribute("href") === "#" + sectionId;

            link.classList.toggle("active", isActive);

            if (isActive) {

                link.setAttribute("aria-current", "location");

            } else {

                link.removeAttribute("aria-current");

            }

        });

    }


    function updateActiveSection() {

        let currentSection = sections[0].id;

        sections.forEach(section => {

            const position =
                section.getBoundingClientRect().top;

            if (position <= 160) {

                currentSection = section.id;

            }

        });

        if (
            window.scrollY + window.innerHeight >=
            document.documentElement.scrollHeight - 5
        ) {

            currentSection = sections[sections.length - 1].id;

        }

        setActiveSection(currentSection);

    }


    window.addEventListener(
        "scroll",
        updateActiveSection,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        updateActiveSection
    );

    updateActiveSection();


    /* Smooth navigation */

    const sectionLinks = document.querySelectorAll(
        '.topic-contents a[href^="#"], ' +
        '.topic-quick-links a[href^="#"]'
    );

    sectionLinks.forEach(link => {

        link.addEventListener("click", function (event) {

            const sectionId =
                link.getAttribute("href").substring(1);

            const target =
                document.getElementById(sectionId);

            if (!target) return;

            event.preventDefault();

            const reducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            target.scrollIntoView({

                behavior: reducedMotion ? "auto" : "smooth",

                block: "start"

            });

            history.replaceState(
                null,
                "",
                "#" + sectionId
            );

            setActiveSection(sectionId);

        });

    });

}


/* =========================================
   3. NORMALISE MATHEMATICAL ANSWERS
========================================= */

function normaliseAnswer(answer) {

    return String(answer)

        .trim()

        .toLowerCase()

        .replace(/\s+/g, "")

        .replace(/−/g, "-")

        .replace(/×/g, "*")

        .replace(/÷/g, "/")

        .replace(/,/g, "");

}


/* =========================================
   4. CONVERT NUMERICAL ANSWERS
========================================= */

function parseNumericalAnswer(answer) {

    const value = normaliseAnswer(answer);

    const numberPattern =
        /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;

    if (numberPattern.test(value)) {

        return Number(value);

    }


    /* Fractions */

    const fraction = value.split("/");

    if (

        fraction.length === 2 &&

        numberPattern.test(fraction[0]) &&

        numberPattern.test(fraction[1])

    ) {

        const numerator = Number(fraction[0]);

        const denominator = Number(fraction[1]);

        if (denominator === 0) return NaN;

        return numerator / denominator;

    }


    /* Percentages */

    if (value.endsWith("%")) {

        const percentage = value.slice(0, -1);

        if (numberPattern.test(percentage)) {

            return Number(percentage) / 100;

        }

    }

    return NaN;

}


/* =========================================
   5. COMPARE ANSWERS
========================================= */

function answersMatch(
    studentAnswer,
    correctAnswer,
    tolerance = 0.000001,
    exact = false
) {

    const student = normaliseAnswer(studentAnswer);

    const correct = normaliseAnswer(correctAnswer);

    if (student === correct) return true;

    if (exact) return false;

    const studentNumber =
        parseNumericalAnswer(student);

    const correctNumber =
        parseNumericalAnswer(correct);

    if (

        Number.isFinite(studentNumber) &&

        Number.isFinite(correctNumber)

    ) {

        return Math.abs(
            studentNumber - correctNumber
        ) <= tolerance;

    }

    return false;

}


/* =========================================
   6. INTERACTIVE ANSWER CHECKING
========================================= */

function initialiseAnswerChecking() {

    const questions = document.querySelectorAll(
        ".practice-question[data-answer]"
    );

    questions.forEach(question => {

        const input =
            question.querySelector(".answer-input");

        const button =
            question.querySelector(".check-answer-button");

        const feedback =
            question.querySelector(".answer-feedback");

        if (!input || !button || !feedback) return;

        feedback.setAttribute("aria-live", "polite");


        function checkAnswer() {

            const studentAnswer = input.value.trim();

            const acceptedAnswers =
                question.dataset.answer.split("|");

            const customTolerance =
                Number(question.dataset.tolerance);

            const tolerance =
                Number.isFinite(customTolerance) &&
                customTolerance >= 0
                    ? customTolerance
                    : 0.000001;

            const exact =
                question.dataset.exact === "true";

            feedback.classList.remove(
                "correct",
                "incorrect"
            );


            if (!studentAnswer) {

                feedback.textContent =
                    "Please enter an answer first.";

                return;

            }


            const isCorrect = acceptedAnswers.some(
                answer => answersMatch(
                    studentAnswer,
                    answer,
                    tolerance,
                    exact
                )
            );


            if (isCorrect) {

                feedback.textContent =
                    "✓ Correct! Well done.";

                feedback.classList.add("correct");

            } else {

                feedback.textContent =
                    question.dataset.hint ||
                    "Not quite. Try again or reveal the worked solution.";

                feedback.classList.add("incorrect");

            }

        }


        button.addEventListener("click", checkAnswer);


        input.addEventListener("keydown", function (event) {

            if (event.key === "Enter") {

                event.preventDefault();

                checkAnswer();

            }

        });


        input.addEventListener("input", function () {

            feedback.textContent = "";

            feedback.classList.remove(
                "correct",
                "incorrect"
            );

        });

    });

}


/* =========================================
   7. REVEALABLE WORKED SOLUTIONS
========================================= */

function initialiseWorkedSolutions() {

    const solutions =
        document.querySelectorAll(".solution-details");

    solutions.forEach(solution => {

        const summary =
            solution.querySelector("summary");

        if (!summary) return;


        function updateSummary() {

            summary.textContent = solution.open

                ? "Hide Worked Solution"

                : "Reveal Worked Solution";

        }


        solution.addEventListener("toggle", updateSummary);

        updateSummary();

    });

}


/* =========================================
   8. FACTORIAL CALCULATION
========================================= */

function factorial(number) {

    if (

        !Number.isInteger(number) ||

        number < 0 ||

        number > 170

    ) {

        return NaN;

    }

    let result = 1;

    for (let i = 2; i <= number; i++) {

        result *= i;

    }

    return result;

}


/* =========================================
   9. INTERACTIVE FACTORIAL CALCULATORS
========================================= */

function initialiseFactorialCalculators() {

    const calculators = document.querySelectorAll(
        '[data-tool="factorial"]'
    );

    calculators.forEach(calculator => {

        const input =
            calculator.querySelector(".factorial-input");

        const value =
            calculator.querySelector(".factorial-value");

        const result =
            calculator.querySelector(".factorial-result");

        const expansion =
            calculator.querySelector(".factorial-expansion");

        if (!input || !result) return;


        function updateFactorial() {

            const number = Number(input.value);

            if (

                input.value.trim() === "" ||

                !Number.isInteger(number) ||

                number < 0 ||

                number > 18

            ) {

                result.textContent =
                    "Enter a whole number from 0 to 18.";

                if (value) value.textContent = "";

                if (expansion) expansion.textContent = "";

                return;

            }

            const answer = factorial(number);

            if (value) {

                value.textContent = number;

            }

            result.textContent =
                number + "! = " +
                answer.toLocaleString("en-IE");


            if (expansion) {

                if (number === 0) {

                    expansion.textContent = "0! = 1";

                } else {

                    const terms = [];

                    for (let i = number; i >= 1; i--) {

                        terms.push(i);

                    }

                    expansion.textContent =
                        terms.join(" × ");

                }

            }

        }


        input.addEventListener("input", updateFactorial);

        updateFactorial();

    });

}


/* =========================================
   10. UPDATE MATHEMATICAL NOTATION
========================================= */

async function refreshMath(element) {

    if (!window.MathJax) return;

    try {

        if (window.MathJax.startup?.promise) {

            await window.MathJax.startup.promise;

        }

        if (typeof window.MathJax.typesetPromise === "function") {

            await window.MathJax.typesetPromise(
                element ? [element] : undefined
            );

        }

    } catch (error) {

        console.warn("MathJax update failed:", error);

    }

}
