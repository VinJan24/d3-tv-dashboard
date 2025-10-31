// Pie Chart (Donut): Screen Technology Distribution
function generatePieChart() {
    const plotContainer = d3.select("#pie-chart");
    const plotWidth = Math.min(plotContainer.node().getBoundingClientRect().width, 400);
    const plotHeight = 400;
    const radius = Math.min(plotWidth, plotHeight) / 2 - 20;
    const innerRadius = radius * 0.6; // Creates donut effect

    plotContainer.selectAll("*").remove();

    const svg = plotContainer
        .append("svg")
        .attr("width", plotWidth)
        .attr("height", plotHeight)
        .append("g")
        .attr("transform", `translate(${plotWidth / 2},${plotHeight / 2})`);

    d3.csv("Ex5_TV_energy.csv").then(data => {
        const techCounts = d3.rollup(
            data,
            v => v.length,
            d => d.screen_tech
        );

        const pieData = Array.from(techCounts, ([technology, count]) => ({
            technology,
            count
        }));

        const colorScale = d3.scaleOrdinal()
            .domain(pieData.map(d => d.technology))
            .range(["#3498db", "#e67e22", "#2ecc71"]);

        const pie = d3.pie()
            .value(d => d.count)
            .sort(null);

        const arc = d3.arc()
            .innerRadius(innerRadius)
            .outerRadius(radius);

        const arcHover = d3.arc()
            .innerRadius(innerRadius)
            .outerRadius(radius + 10);

        const tooltip = d3.select("body")
            .append("div")
            .attr("class", "tooltip")
            .style("opacity", 0);

        const total = d3.sum(pieData, d => d.count);

        const arcs = svg.selectAll("path")
            .data(pie(pieData))
            .enter()
            .append("path")
            .attr("fill", d => colorScale(d.data.technology))
            .attr("stroke", "white")
            .attr("stroke-width", 2)
            .style("opacity", 0.9)
            .on("mouseover", function(event, d) {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr("d", arcHover)
                    .style("opacity", 1);

                const percentage = ((d.data.count / total) * 100).toFixed(1);

                tooltip.transition()
                    .duration(200)
                    .style("opacity", 0.9);

                tooltip.html(`
                    <strong>${d.data.technology}</strong><br/>
                    Count: ${d.data.count}<br/>
                    Percentage: ${percentage}%
                `)
                    .style("left", (event.pageX + 10) + "px")
                    .style("top", (event.pageY - 28) + "px");
            })
            .on("mouseout", function() {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr("d", arc)
                    .style("opacity", 0.9);

                tooltip.transition()
                    .duration(500)
                    .style("opacity", 0);
            });

        arcs.transition()
            .duration(1000)
            .attrTween("d", function(d) {
                const interpolate = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
                return function(t) {
                    return arc(interpolate(t));
                };
            });

        const labelArc = d3.arc()
            .innerRadius(radius * 0.8)
            .outerRadius(radius * 0.8);

        svg.selectAll("text")
            .data(pie(pieData))
            .enter()
            .append("text")
            .attr("transform", d => `translate(${labelArc.centroid(d)})`)
            .attr("text-anchor", "middle")
            .style("font-size", "14px")
            .style("font-weight", "bold")
            .style("fill", "white")
            .style("opacity", 0)
            .text(d => {
                const percentage = ((d.data.count / total) * 100).toFixed(0);
                return percentage > 5 ? `${percentage}%` : "";
            })
            .transition()
            .delay(1000)
            .duration(500)
            .style("opacity", 1);

        svg.append("text")
            .attr("text-anchor", "middle")
            .attr("dy", "-0.5em")
            .style("font-size", "24px")
            .style("font-weight", "bold")
            .style("fill", "#2c3e50")
            .text(total);

        svg.append("text")
            .attr("text-anchor", "middle")
            .attr("dy", "1em")
            .style("font-size", "14px")
            .style("fill", "#7f8c8d")
            .text("Total TVs");

        const legend = svg.append("g")
            .attr("class", "legend")
            .attr("transform", `translate(${radius + 30}, ${-radius + 20})`);

        pieData.forEach((d, i) => {
            const legendRow = legend.append("g")
                .attr("transform", `translate(0, ${i * 25})`);

            legendRow.append("rect")
                .attr("width", 18)
                .attr("height", 18)
                .attr("fill", colorScale(d.technology))
                .attr("rx", 3);

            legendRow.append("text")
                .attr("x", 25)
                .attr("y", 14)
                .style("font-size", "12px")
                .style("fill", "#4a5568")
                .text(d.technology);
        });

    }).catch(error => {
        console.error("Error loading pie chart data:", error);
    });
}

// Create pie chart on load
generatePieChart();

// Redraw on window resize
window.addEventListener("resize", generatePieChart);
