import * as React from 'react';
import { motion, MotionValue, useMotionValue, useSpring } from 'framer-motion';

const COUNT = 6;
const MAX_COUNT = 10;
const SIZE = 5;
const OPACITY = 0.8;

export const CursorTrail = React.memo(function CursorTrail() {
	const mouseX = useMotionValue(0);
	const mouseY = useMotionValue(0);

	React.useEffect(() => {
		const move = (e: MouseEvent) => {
			mouseX.set(e.clientX);
			mouseY.set(e.clientY);
		};

		window.addEventListener('mousemove', move);

		return () => {
            window.removeEventListener('mousemove', move);
        }
	}, []);

	const springs: { x: MotionValue<number>; y: MotionValue<number> }[] = [];

	let lastX: MotionValue<number> = mouseX;
	let lastY: MotionValue<number> = mouseY;

	for (let i = 0; i < MAX_COUNT; i++) {
		const springX = useSpring(lastX, { stiffness: 300, damping: 25 });
		const springY = useSpring(lastY, { stiffness: 300, damping: 25 });
		springs.push({ x: springX, y: springY });
		lastX = springX;
		lastY = springY;
	}

	const visibleSprings = springs.slice(0, COUNT);

	return (
		<>
			{visibleSprings.map((spring, i) => (
				<motion.div
					key={i}
                    className='fixed z-10 pointer-events-none bg-indigo-500'
					style={{
						position: 'fixed',
						left: -SIZE / 2,
						top: -SIZE / 2,
						width: SIZE,
						height: SIZE,
						x: spring.x,
						y: spring.y,
						opacity: OPACITY * (1 - i / COUNT),
					}}
				/>
			))}
		</>
	);
});
