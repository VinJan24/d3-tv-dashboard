// Line Chart: Power Prices Over Time
function generateLineChart() {
    const margins = { top: 20, right: 30, bottom: 50, left: 60 };
    const plotContainer = d3.select("#line-chart");
    const plotWidth = plotContainer.node().getBoundingClientRect().width - margins.left - margins.right;
    const plotHeight = 400 - margins.top - margins.bottom;

    plotContainer.selectAll("*").remove();

    const svg = plotContainer
        .append("svg")
        .attr("width", plotWidth + margins.left + margins.right)
        .attr("height", plotHeight + margins.top + margins.bottom)
        .append("g")
        .attr("transform", `translate(${margins.left},${margins.top})`);

    d3.csv("Ex5_ARE_Spot_Prices.csv").then(data => {
        data.forEach(d => {
            d.Year = +d.Year;
            d.Queensland = +d["Queensland ($ per megawatt hour)"];
            d.NSW = +d["New South Wales ($ per megawatt hour)"];
            d.Victoria = +d["Victoria ($ per megawatt hour)"];
            d.SouthAustralia = +d["South Australia ($ per megawatt hour)"];
            d.Average = +d["Average Price (notTas-Snowy)"];
        });

        const xScale = d3.scaleLinear()
            .domain(d3.extent(data, d => d.Year))
            .range([0, plotWidth]);

        const maxPrice = d3.max(data, d => Math.max(
            d.Queensland || 0,
            d.NSW || 0,
            d.Victoria || 0,
            d.SouthAustralia || 0
        ));

        const yScale = d3.scaleLinear()
            .domain([0, maxPrice + 20])
            .range([plotHeight, 0]);

        svg.append("g")
            .attr("class", "grid")
            .attr("opacity", 0.1)
            .call(d3.axisLeft(yScale)
                .tickSize(-plotWidth)
                .tickFormat("")
            );

        svg.append("g")
            .attr("class", "axis")
            .attr("transform", `translate(0,${plotHeight})`)
            .call(d3.axisBottom(xScale)
                .tickFormat(d3.format("d"))
            );

        svg.append("text")
            .attr("x", plotWidth / 2)
            .attr("y", plotHeight + 40)
            .attr("text-anchor", "middle")
            .style("font-size", "14px")
            .style("fill", "#4a5568")
            .text("Year");

        svg.append("g")
            .attr("class", "axis")
            .call(d3.axisLeft(yScale));

        svg.append("text")
            .attr("transform", "rotate(-90)")
            .attr("x", -plotHeight / 2)
            .attr("y", -45)
            .attr("text-anchor", "middle")
            .style("font-size", "14px")
            .style("fill", "#4a5568")
            .text("Price ($ per MWh)");

        const colorScale = d3.scaleOrdinal()
            .domain(["Queensland", "NSW", "Victoria", "SouthAustralia", "Average"])
            .range(["#e74c3c", "#3498db", "#2ecc71", "#f39c12", "#9b59b6"]);

        const line = d3.line()
            .defined(d => !isNaN(d.value))
            .x(d => xScale(d.year))
            .y(d => yScale(d.value))
            .curve(d3.curveMonotoneX);

        const states = [
            { name: "Queensland", key: "Queensland" },
            { name: "NSW", key: "NSW" },
            { name: "Victoria", key: "Victoria" },
            { name: "South Australia", key: "SouthAustralia" },
            { name: "Average", key: "Average" }
        ];

        states.forEach(state => {
            const stateData = data.map(d => ({
                year: d.Year,
                value: d[state.key]
            })).filter(d => !isNaN(d.value));

            const path = svg.append("path")
                .datum(stateData)
                .attr("fill", "none")
                .attr("stroke", colorScale(state.key))
                .attr("stroke-width", state.key === "Average" ? 3 : 2)
                .attr("opacity", state.key === "Average" ? 1 : 0.6)
                .attr("d", line);

            const pathLength = path.node().getTotalLength();
            path
                .attr("stroke-dasharray", pathLength)
                .attr("stroke-dashoffset", pathLength)
                .transition()
                .duration(2000)
                .attr("stroke-dashoffset", 0);
        });

        const tooltip = d3.select("body")
            .append("div")
            .attr("class", "tooltip")
            .style("opacity", 0);

        const avgData = data.map(d => ({
            year: d.Year,
            value: d.Average,
            qld: d.Queensland,
            nsw: d.NSW,
            vic: d.Victoria,
            sa: d.SouthAustralia
        }));

        svg.selectAll("circle")
            .data(avgData)
            .enter()
            .append("circle")
            .attr("cx", d => xScale(d.year))
            .attr("cy", d => yScale(d.value))
            .attr("r", 0)
            .attr("fill", colorScale("Average"))
            .attr("stroke", "white")
            .attr("stroke-width", 2)
            .transition()
            .delay((d, i) => i * 50)
            .duration(500)
            .attr("r", 4);

        svg.selectAll("circle")
            .on("mouseover", function(event, d) {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr("r", 7);

                tooltip.transition()
                    .duration(200)
                    .style("opacity", 0.9);

                tooltip.html(`
                    <strong>Year: ${d.year}</strong><br/>
                    Average: $${d.value.toFixed(2)}/MWh<br/>
                    <hr style="margin: 5px 0;">
                    QLD: $${d.qld.toFixed(2)}<br/>
                    NSW: $${d.nsw.toFixed(2)}<br/>
                    VIC: $${d.vic.toFixed(2)}<br/>
                    SA: $${d.sa.toFixed(2)}
                `)
                    .style("left", (event.pageX + 10) + "px")
                    .style("top", (event.pageY - 28) + "px");
            })
            .on("mouseout", function() {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr("r", 4);

                tooltip.transition()
                    .duration(500)
                    .style("opacity", 0);
            });

        const legend = svg.append("g")
            .attr("class", "legend")
            .attr("transform", `translate(${plotWidth - 140}, 10)`);

        states.forEach((state, i) => {
            const legendRow = legend.append("g")
                .attr("transform", `translate(0, ${i * 20})`);

            legendRow.append("line")
                .attr("x1", 0)
                .attr("x2", 20)
                .attr("y1", 0)
                .attr("y2", 0)
                .attr("stroke", colorScale(state.key))
                .attr("stroke-width", state.key === "Average" ? 3 : 2)
                .attr("opacity", state.key === "Average" ? 1 : 0.6);

            legendRow.append("text")
                .attr("x", 25)
                .attr("y", 5)
                .style("font-size", "12px")
                .style("fill", "#4a5568")
                .text(state.name);
        });

    }).catch(error => {
        console.error("Error loading line chart data:", error);
    });
}

// Create line chart on load
generateLineChart();

// Redraw on window resize
window.addEventListener("resize", generateLineChart);
