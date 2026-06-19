/**
 * Custom SVG Line/Area Chart Renderer
 * Renders a glowing matcha green activity graph matching the MatchaV2 UI design.
 */

function renderSVGChart(containerId, data) {
	const container = document.getElementById(containerId);
	if (!container || !data || data.length === 0) return;

	// Clear previous content
	container.innerHTML = '';

	// Get dimensions
	const width = container.clientWidth || 600;
	const height = container.clientHeight || 250;

	// Padding
	const paddingLeft = 40;
	const paddingRight = 15;
	const paddingTop = 20;
	const paddingBottom = 30;

	const graphWidth = width - paddingLeft - paddingRight;
	const graphHeight = height - paddingTop - paddingBottom;

	// Find min/max values
	const values = data.map(d => d.players);
	const maxVal = Math.max(...values, 100) * 1.1; // Add 10% headroom
	const minVal = 0; // Baseline at 0

	// Map points to SVG coordinates
	const points = data.map((d, index) => {
		const x = paddingLeft + (index / (data.length - 1)) * graphWidth;
		// Y-axis is inverted in SVG
		const y = paddingTop + graphHeight - ((d.players - minVal) / (maxVal - minVal)) * graphHeight;
		return { x, y, time: d.time, val: d.players };
	});

	// Create SVG element
	const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	svg.setAttribute('width', '100%');
	svg.setAttribute('height', '100%');
	svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
	svg.style.overflow = 'visible';

	// Define Gradients and Filters
	const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');

	// Area gradient fill (Orange -> Transparent)
	const areaGrad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
	areaGrad.setAttribute('id', 'chartAreaGradient');
	areaGrad.setAttribute('x1', '0');
	areaGrad.setAttribute('y1', '0');
	areaGrad.setAttribute('x2', '0');
	areaGrad.setAttribute('y2', '1');
	areaGrad.innerHTML = `
		<stop offset="0%" stop-color="#7ba668" stop-opacity="0.4" />
		<stop offset="100%" stop-color="#7ba668" stop-opacity="0.0" />
	`;
	defs.appendChild(areaGrad);

	// Line glow filter
	const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
	filter.setAttribute('id', 'glow');
	filter.setAttribute('x', '-20%');
	filter.setAttribute('y', '-20%');
	filter.setAttribute('width', '140%');
	filter.setAttribute('height', '140%');
	filter.innerHTML = `
		<feGaussianBlur stdDeviation="6" result="blur" />
		<feMerge>
			<feMergeNode in="blur" />
			<feMergeNode in="SourceGraphic" />
		</feMerge>
	`;
	defs.appendChild(filter);

	svg.appendChild(defs);

	// Draw Y Grid lines (3 divisions)
	const gridDivs = 4;
	for (let i = 0; i <= gridDivs; i++) {
		const yVal = minVal + (i / gridDivs) * (maxVal - minVal);
		const y = paddingTop + graphHeight - (i / gridDivs) * graphHeight;

		// Line
		const gridLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
		gridLine.setAttribute('x1', paddingLeft);
		gridLine.setAttribute('y1', y);
		gridLine.setAttribute('x2', width - paddingRight);
		gridLine.setAttribute('y2', y);
		gridLine.setAttribute('stroke', 'rgba(255, 255, 255, 0.03)');
		gridLine.setAttribute('stroke-width', '1');
		svg.appendChild(gridLine);

		// Label
		const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
		label.setAttribute('x', paddingLeft - 10);
		label.setAttribute('y', y + 4);
		label.setAttribute('fill', '#6b7280');
		label.setAttribute('font-size', '10px');
		label.setAttribute('font-family', 'Outfit');
		label.setAttribute('text-anchor', 'end');
		label.textContent = Math.round(yVal);
		svg.appendChild(label);
	}

	// Draw X Labels (every 4th hour for readability)
	data.forEach((d, index) => {
		if (index % 4 === 0 || index === data.length - 1) {
			const x = paddingLeft + (index / (data.length - 1)) * graphWidth;

			const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
			label.setAttribute('x', x);
			label.setAttribute('y', height - 10);
			label.setAttribute('fill', '#6b7280');
			label.setAttribute('font-size', '10px');
			label.setAttribute('font-family', 'Outfit');
			label.setAttribute('text-anchor', 'middle');
			label.textContent = d.time;
			svg.appendChild(label);
		}
	});

	// Generate curve path using cubic bezier for smooth representation
	let pathD = `M ${points[0].x} ${points[0].y}`;
	for (let i = 1; i < points.length; i++) {
		const prev = points[i - 1];
		const curr = points[i];
		// Control points for smooth curve
		const cpX1 = prev.x + (curr.x - prev.x) / 2;
		const cpY1 = prev.y;
		const cpX2 = prev.x + (curr.x - prev.x) / 2;
		const cpY2 = curr.y;
		pathD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${curr.x} ${curr.y}`;
	}

	// Generate closed area path
	const areaPathD = `${pathD} L ${points[points.length - 1].x} ${paddingTop + graphHeight} L ${points[0].x} ${paddingTop + graphHeight} Z`;

	// Render Area Fill
	const areaPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
	areaPath.setAttribute('d', areaPathD);
	areaPath.setAttribute('fill', 'url(#chartAreaGradient)');
	svg.appendChild(areaPath);

	// Render Line Path
	const linePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
	linePath.setAttribute('d', pathD);
	linePath.setAttribute('fill', 'none');
	linePath.setAttribute('stroke', '#7ba668');
	linePath.setAttribute('stroke-width', '3');
	linePath.setAttribute('filter', 'url(#glow)');
	svg.appendChild(linePath);

	// Render Interactive Dots
	points.forEach((p, index) => {
		// Render only the final/current active point dot highlighted, plus interactive dots
		if (index === points.length - 1) {
			const outerDot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
			outerDot.setAttribute('cx', p.x);
			outerDot.setAttribute('cy', p.y);
			outerDot.setAttribute('r', '8');
			outerDot.setAttribute('fill', 'rgba(123, 166, 104, 0.3)');
			svg.appendChild(outerDot);

			const innerDot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
			innerDot.setAttribute('cx', p.x);
			innerDot.setAttribute('cy', p.y);
			innerDot.setAttribute('r', '4');
			innerDot.setAttribute('fill', '#ffffff');
			innerDot.setAttribute('stroke', '#7ba668');
			innerDot.setAttribute('stroke-width', '2');
			svg.appendChild(innerDot);
		}
	});

	// Append complete SVG to parent
	container.appendChild(svg);
}

window.renderSVGChart = renderSVGChart;
