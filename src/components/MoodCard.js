// src/components/MoodCard.js
// Plain JavaScript version without React/JSX

import './MoodCard.css';

export default function MoodCard(mood, isSelected, onClick) {
    // Create button
    var btn = document.createElement('button');
    btn.className = 'mood-card' + (isSelected ? ' selected' : '');
    btn.style.setProperty('--mood-color', mood.color);
    btn.style.setProperty('--mood-bg', mood.bg);

    // Click handler
    btn.addEventListener('click', function() {
        if (typeof onClick === 'function') {
            onClick(mood);
        }
    });

    // Emoji
    var emojiDiv = document.createElement('div');
    emojiDiv.className = 'mood-emoji';
    emojiDiv.textContent = mood.emoji;
    btn.appendChild(emojiDiv);

    // Label
    var labelDiv = document.createElement('div');
    labelDiv.className = 'mood-label';
    labelDiv.textContent = mood.label;
    btn.appendChild(labelDiv);

    // Selected ring
    if (isSelected) {
        var ringDiv = document.createElement('div');
        ringDiv.className = 'mood-selected-ring';
        btn.appendChild(ringDiv);
    }

    return btn;
}