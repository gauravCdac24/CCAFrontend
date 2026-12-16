import { useEffect, useRef } from 'react';
import { Box } from '@mui/material';

const SAFFRON = '#FF9933';
const WHITE = '#FFFFFF';
const GREEN = '#138808';
const NAVY = '#000080';

const OVERSCAN = 1.12; // taller than the area, so the wave never uncovers the top or bottom edge
const STRIP = 2; // width in device pixels of each column that is shifted to form the wave

/** Flat flag, drawn once and then sampled column by column for every frame. */
const drawFlag = (width, height) => {
    const flag = document.createElement('canvas');
    flag.width = width;
    flag.height = height;
    const ctx = flag.getContext('2d');
    const band = height / 3;

    [SAFFRON, WHITE, GREEN].forEach((color, index) => {
        ctx.fillStyle = color;
        ctx.fillRect(0, Math.round(index * band), width, Math.ceil(band));
    });

    // Ashoka Chakra: rim, hub and 24 spokes
    const radius = Math.min(band * 0.46, width * 0.4);
    ctx.translate(width / 2, height / 2);
    ctx.strokeStyle = NAVY;
    ctx.fillStyle = NAVY;
    ctx.lineWidth = radius * 0.1;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.95, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = radius * 0.04;
    for (let spoke = 0; spoke < 24; spoke += 1) {
        ctx.rotate(Math.PI / 12);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(radius * 0.92, 0);
        ctx.stroke();
    }
    return flag;
};

/**
 * Faint, decorative waving Indian flag. Covers the whole of the nearest positioned ancestor and
 * stays still for visitors who prefer reduced motion.
 */
const WavingFlag = ({ opacity = 0.14 }) => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return undefined;

        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let flag = null;
        let frame = 0;

        const render = (time) => {
            if (!flag) return;
            const { width, height } = flag;
            const top = (canvas.height - height) / 2;
            const phase = time / 700;

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (let x = 0; x < width; x += STRIP) {
                const strip = Math.min(STRIP, width - x);
                const along = x / width;
                const angle = along * Math.PI * 3.5 - phase;
                // The wave grows away from the hoist (left) edge.
                const y = top + Math.sin(angle) * Math.min(height * 0.05, width * 0.03) * (0.25 + 0.75 * along);
                ctx.drawImage(flag, x, 0, strip, height, x, y, strip, height);

                const shade = Math.cos(angle) * (0.4 + 0.6 * along);
                ctx.fillStyle = shade > 0
                    ? `rgba(0, 0, 0, ${shade * 0.3})`
                    : `rgba(255, 255, 255, ${-shade * 0.25})`;
                ctx.fillRect(x, y, strip, height);
            }
        };

        const loop = (time) => {
            render(time);
            frame = requestAnimationFrame(loop);
        };

        const start = () => {
            cancelAnimationFrame(frame);
            // Draw straight away: resizing the canvas clears it.
            render(motion.matches ? 0 : performance.now());
            if (!motion.matches) frame = requestAnimationFrame(loop);
        };

        const observer = new ResizeObserver(() => {
            const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
            canvas.width = Math.round(canvas.clientWidth * ratio);
            canvas.height = Math.round(canvas.clientHeight * ratio);
            // The bands stretch to cover the whole area; the chakra stays round.
            flag = canvas.width > 0 && canvas.height > 0
                ? drawFlag(canvas.width, Math.round(canvas.height * OVERSCAN))
                : null;
            start();
        });

        observer.observe(canvas);
        motion.addEventListener('change', start);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            motion.removeEventListener('change', start);
        };
    }, []);

    return (
        <Box
            component="canvas"
            ref={canvasRef}
            aria-hidden
            sx={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                opacity,
                // The high-contrast theme uses a plain background.
                display: (theme) => (theme.palette.bodycolor.text === '#FFFFFF' ? 'none' : 'block'),
            }}
        />
    );
};

export default WavingFlag;
