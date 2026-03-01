const canvas = document.getElementById('sortCanvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const algoSelect = document.getElementById('algoSelect');
const swapCountEl = document.getElementById('swapCount');
const comparisonCountEl = document.getElementById('comparisonCount');
const timeElapsedEl = document.getElementById('timeElapsed');
const audioToggle = document.getElementById('audioToggle');

let bars = [];
let numBars = 10;
let isSorting = false;
let swaps = 0;
let comparisons = 0;
let startTime = 0;
let timerId = null;
let currentIndex = -1;
let comparingIndexes = [];
let pivotIndex = -1;

// Audio context
let audioCtx = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playTone(freq) {
    if (!audioCtx || !audioToggle.checked) return;

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.1);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.1);
}

function getSelectedBarCount() {
    return parseInt(document.querySelector('input[name="bars"]:checked').value);
}

function getSelectedSpeed() {
    return parseInt(document.querySelector('input[name="speed"]:checked').value);
}

function initBars() {
    bars = [];
    numBars = getSelectedBarCount();
    for (let i = 0; i < numBars; i++) {
        bars.push(Math.random());
    }
    swaps = 0;
    comparisons = 0;
    currentIndex = -1;
    comparingIndexes = [];
    pivotIndex = -1;
    resetTimer();
    updateStats();
    draw();
}

function resetTimer() {
    stopTimer();
    timeElapsedEl.textContent = '0.0s';
}

function startTimer() {
    startTime = Date.now();
    timerId = setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000;
        timeElapsedEl.textContent = elapsed.toFixed(1) + 's';
    }, 100);
}

function stopTimer() {
    if (timerId) {
        clearInterval(timerId);
        timerId = null;
    }
}

function updateStats() {
    swapCountEl.textContent = swaps;
    comparisonCountEl.textContent = comparisons;
}

function resize() {
    const wrapper = canvas.parentElement;
    canvas.width = wrapper.clientWidth;
    canvas.height = wrapper.clientHeight;
    draw();
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const barWidth = canvas.width / numBars;

    bars.forEach((height, i) => {
        const x = i * barWidth;
        const h = height * (canvas.height - 40);
        const y = canvas.height - h;

        let color = '';
        const hue = 220 + (height * 60);
        const saturation = 70;
        const lightness = 50 + (height * 10);

        if (i === pivotIndex) {
            color = '#ef4444';
        } else if (comparingIndexes.includes(i)) {
            color = '#f8fafc';
        } else {
            color = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
        }

        ctx.fillStyle = color;

        if (comparingIndexes.includes(i) || i === pivotIndex) {
            ctx.shadowBlur = 15;
            ctx.shadowColor = i === pivotIndex ? 'rgba(239, 68, 68, 0.5)' : 'rgba(255, 255, 255, 0.5)';
        } else {
            ctx.shadowBlur = 0;
        }

        ctx.beginPath();
        ctx.roundRect(x + 1, y, barWidth - 2, h, [4, 4, 0, 0]);
        ctx.fill();
    });
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function getDelay() {
    const speed = getSelectedSpeed();
    return Math.max(1, 250 - (speed * 2.5));
}

async function playBarSound(index) {
    if (index < 0 || index >= bars.length) return;
    const freq = 100 + (bars[index] * 1100);
    playTone(freq);
}

// Algorithms
async function gnomeSort() {
    let i = 0;
    while (i < bars.length - 1 && isSorting) {
        comparisons++;
        comparingIndexes = [i, i + 1];
        await playBarSound(i);
        const delay = getDelay();
        await sleep(delay / 2);
        await playBarSound(i + 1);
        draw();
        if (bars[i + 1] > bars[i]) {
            [bars[i], bars[i + 1]] = [bars[i + 1], bars[i]];
            swaps++;
            i = 0;
        } else {
            i++;
        }
        updateStats();
        await sleep(delay / 2);
    }
}

async function bubbleSort() {
    for (let i = 0; i < bars.length; i++) {
        for (let j = 0; j < bars.length - i - 1; j++) {
            if (!isSorting) return;
            comparisons++;
            comparingIndexes = [j, j + 1];
            await playBarSound(j);
            const delay = getDelay();
            await sleep(delay / 2);
            await playBarSound(j + 1);
            draw();
            if (bars[j] < bars[j + 1]) {
                [bars[j], bars[j + 1]] = [bars[j + 1], bars[j]];
                swaps++;
            }
            updateStats();
            await sleep(delay / 2);
        }
    }
}

async function selectionSort() {
    for (let i = 0; i < bars.length; i++) {
        let maxIdx = i;
        pivotIndex = i;
        for (let j = i + 1; j < bars.length; j++) {
            if (!isSorting) return;
            comparisons++;
            comparingIndexes = [j];
            await playBarSound(j);
            const delay = getDelay();
            draw();
            if (bars[j] > bars[maxIdx]) {
                maxIdx = j;
            }
            updateStats();
            await sleep(delay);
        }
        if (maxIdx !== i) {
            [bars[i], bars[maxIdx]] = [bars[maxIdx], bars[i]];
            swaps++;
        }
        pivotIndex = -1;
    }
}

async function insertionSort() {
    for (let i = 1; i < bars.length; i++) {
        let key = bars[i];
        let j = i - 1;
        pivotIndex = i;
        while (j >= 0 && bars[j] < key) {
            if (!isSorting) return;
            comparisons++;
            comparingIndexes = [j];
            await playBarSound(j);
            const delay = getDelay();
            draw();
            bars[j + 1] = bars[j];
            j = j - 1;
            swaps++;
            updateStats();
            await sleep(delay);
        }
        bars[j + 1] = key;
        pivotIndex = -1;
    }
}

async function quickSort(start, end) {
    if (start >= end || !isSorting) return;
    let index = await partition(start, end);
    await Promise.all([
        quickSort(start, index - 1),
        quickSort(index + 1, end)
    ]);
}

async function partition(start, end) {
    let pivotValue = bars[end];
    let pivotIndexLoc = start;
    pivotIndex = end;
    for (let i = start; i < end; i++) {
        if (!isSorting) return;
        comparisons++;
        comparingIndexes = [i, pivotIndexLoc];
        await playBarSound(i);
        const delay = getDelay();
        draw();
        if (bars[i] > pivotValue) {
            [bars[i], bars[pivotIndexLoc]] = [bars[pivotIndexLoc], bars[i]];
            pivotIndexLoc++;
            swaps++;
        }
        updateStats();
        await sleep(delay);
    }
    [bars[pivotIndexLoc], bars[end]] = [bars[end], bars[pivotIndexLoc]];
    swaps++;
    pivotIndex = -1;
    return pivotIndexLoc;
}

async function mergeSort(start = 0, end = bars.length - 1) {
    if (start >= end || !isSorting) return;
    let mid = Math.floor((start + end) / 2);
    await mergeSort(start, mid);
    await mergeSort(mid + 1, end);
    await merge(start, mid, end);
}

async function merge(start, mid, end) {
    let left = bars.slice(start, mid + 1);
    let right = bars.slice(mid + 1, end + 1);
    let i = 0, j = 0, k = start;
    while (i < left.length && j < right.length && isSorting) {
        comparisons++;
        comparingIndexes = [start + i, mid + 1 + j];
        await playBarSound(start + i);
        const delay = getDelay();
        draw();
        if (left[i] > right[j]) {
            bars[k] = left[i];
            i++;
        } else {
            bars[k] = right[j];
            j++;
        }
        k++;
        swaps++;
        updateStats();
        await sleep(delay);
    }
    while (i < left.length && isSorting) {
        bars[k] = left[i];
        i++; k++;
        draw();
        await sleep(getDelay());
    }
    while (j < right.length && isSorting) {
        bars[k] = right[j];
        j++; k++;
        draw();
        await sleep(getDelay());
    }
    comparingIndexes = [];
}

async function shellSort() {
    let n = bars.length;
    for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
        for (let i = gap; i < n; i++) {
            let temp = bars[i];
            let j;
            pivotIndex = i;
            for (j = i; j >= gap && bars[j - gap] < temp; j -= gap) {
                if (!isSorting) return;
                comparisons++;
                comparingIndexes = [j, j - gap];
                await playBarSound(j);
                const delay = getDelay();
                draw();
                bars[j] = bars[j - gap];
                swaps++;
                updateStats();
                await sleep(delay);
            }
            bars[j] = temp;
        }
    }
    pivotIndex = -1;
    comparingIndexes = [];
}

async function heapSort() {
    let n = bars.length;
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
        await heapify(n, i);
    }
    for (let i = n - 1; i > 0; i--) {
        if (!isSorting) return;
        [bars[0], bars[i]] = [bars[i], bars[0]];
        swaps++;
        updateStats();
        draw();
        await sleep(getDelay());
        await heapify(i, 0);
    }
}

async function heapify(n, i) {
    if (!isSorting) return;
    let smallest = i;
    let l = 2 * i + 1;
    let r = 2 * i + 2;
    comparisons++;
    comparingIndexes = [i, l, r].filter(idx => idx < n);
    await playBarSound(i);
    const delay = getDelay();
    draw();
    await sleep(delay);
    if (l < n && bars[l] < bars[smallest]) smallest = l;
    if (r < n && bars[r] < bars[smallest]) smallest = r;
    if (smallest !== i) {
        [bars[i], bars[smallest]] = [bars[smallest], bars[i]];
        swaps++;
        updateStats();
        await heapify(n, smallest);
    }
}

// Feature Expansion Algorithms
async function cocktailShakerSort() {
    let start = 0;
    let end = bars.length - 1;
    let swapped = true;
    while (swapped && isSorting) {
        swapped = false;
        for (let i = start; i < end; i++) {
            comparisons++;
            comparingIndexes = [i, i + 1];
            await playBarSound(i);
            const delay = getDelay();
            draw();
            if (bars[i] < bars[i + 1]) {
                [bars[i], bars[i + 1]] = [bars[i + 1], bars[i]];
                swaps++;
                swapped = true;
            }
            updateStats();
            await sleep(delay);
        }
        if (!swapped) break;
        swapped = false;
        end--;
        for (let i = end - 1; i >= start; i--) {
            comparisons++;
            comparingIndexes = [i, i + 1];
            await playBarSound(i);
            const delay = getDelay();
            draw();
            if (bars[i] < bars[i + 1]) {
                [bars[i], bars[i + 1]] = [bars[i + 1], bars[i]];
                swaps++;
                swapped = true;
            }
            updateStats();
            await sleep(delay);
        }
        start++;
    }
}

async function combSort() {
    let gap = bars.length;
    let shrink = 1.3;
    let sorted = false;
    while (!sorted && isSorting) {
        gap = Math.floor(gap / shrink);
        if (gap <= 1) {
            gap = 1;
            sorted = true;
        }
        for (let i = 0; i + gap < bars.length; i++) {
            comparisons++;
            comparingIndexes = [i, i + gap];
            await playBarSound(i);
            const delay = getDelay();
            draw();
            if (bars[i] < bars[i + gap]) {
                [bars[i], bars[i + gap]] = [bars[i + gap], bars[i]];
                swaps++;
                sorted = false;
            }
            updateStats();
            await sleep(delay);
        }
    }
}

async function cycleSort() {
    let n = bars.length;
    for (let cycleStart = 0; cycleStart <= n - 2; cycleStart++) {
        let item = bars[cycleStart];
        let pos = cycleStart;
        pivotIndex = cycleStart;
        for (let i = cycleStart + 1; i < n; i++) {
            comparisons++;
            comparingIndexes = [i];
            await playBarSound(i);
            const delay = getDelay();
            draw();
            if (bars[i] > item) pos++;
            updateStats();
            await sleep(delay);
        }
        if (pos === cycleStart) continue;
        while (item === bars[pos]) pos++;
        if (pos !== cycleStart) {
            let temp = bars[pos];
            bars[pos] = item;
            item = temp;
            swaps++;
            draw();
        }
        while (pos !== cycleStart) {
            pos = cycleStart;
            for (let i = cycleStart + 1; i < n; i++) {
                if (bars[i] > item) pos++;
            }
            while (item === bars[pos]) pos++;
            if (item !== bars[pos]) {
                let temp = bars[pos];
                bars[pos] = item;
                item = temp;
                swaps++;
                draw();
            }
            if (!isSorting) return;
            await sleep(getDelay());
        }
    }
    pivotIndex = -1;
}

// Main Controller
async function startSorting() {
    if (isSorting) return;
    initAudio();
    isSorting = true;
    startBtn.disabled = true;
    algoSelect.disabled = true;
    document.querySelectorAll('input[name="bars"]').forEach(r => r.disabled = true);
    startBtn.textContent = '...';

    startTimer();
    const algo = algoSelect.value;

    if (algo === 'gnome') await gnomeSort();
    else if (algo === 'bubble') await bubbleSort();
    else if (algo === 'selection') await selectionSort();
    else if (algo === 'insertion') await insertionSort();
    else if (algo === 'quick') await quickSort(0, bars.length - 1);
    else if (algo === 'merge') await mergeSort();
    else if (algo === 'shell') await shellSort();
    else if (algo === 'heap') await heapSort();
    else if (algo === 'cocktail') await cocktailShakerSort();
    else if (algo === 'comb') await combSort();
    else if (algo === 'cycle') await cycleSort();

    stopTimer();
    isSorting = false;
    comparingIndexes = [];
    pivotIndex = -1;
    draw();
    startBtn.disabled = false;
    algoSelect.disabled = false;
    document.querySelectorAll('input[name="bars"]').forEach(r => r.disabled = false);
    startBtn.textContent = 'Sort';
}

function reset() {
    isSorting = false;
    initBars();
}

window.addEventListener('resize', resize);
startBtn.addEventListener('click', startSorting);
resetBtn.addEventListener('click', reset);
document.querySelectorAll('input[name="bars"]').forEach(radio => {
    radio.addEventListener('change', initBars);
});

// Initial setup
resize();
initBars();
