// Scatter Plot: Relationship between Energy Efficiency and Power Usage
function generateScatterChart() {
    // Set margins and dimensions
    const margins = { top: 30, right: 40, bottom: 60, left: 70 };
    const plotContainer = d3.select("#scatter-plot");
    const plotWidth = plotContainer.node().getBoundingClientRect().width - margins.left - margins.right;
    const plotHeight = 400 - margins.top - margins.bottom;

    // Clear previous charts
    plotContainer.selectAll("*").remove();

    // Create SVG container for the scatter plot
    const svg = plotContainer
        .append("svg")
        .attr("width", plotWidth + margins.left + margins.right)
        .attr("height", plotHeight + margins.top + margins.bottom)
        .append("g")
        .attr("transform", `translate(${margins.left},${margins.top})`);

    // Load and preprocess data
    d3.csv("Ex5_TV_energy.csv").then(data => {
        data.forEach(d => {
            d.energy_rating = +d.star2;
            d.power_consumption = +d.energy_consumpt;
            d.screen_type = d.screen_tech;
            d.size_inch = +d.screensize;
        });

        // Create scales for the axes
        const xScale = d3.scaleLinear()
            .domain([0, d3.max(data, d => d.energy_rating) + 0.5])
            .range([0, plotWidth]);

        const yScale = d3.scaleLinear()
            .domain([0, d3.max(data, d => d.power_consumption) + 50])
            .range([plotHeight, 0]);

        // Color scale for screen technologies
        const colorScale = d3.scaleOrdinal()
            .domain(["LCD", "LCD (LED)", "OLED"])
            .range(["#3182bd", "#e6550d", "#31a354"]);

        // Add gridlines to the chart
        svg.append("g")
            .attr("class", "grid")
            .attr("opacity", 0.1)
            .call(d3.axisLeft(yScale)
                .tickSize(-plotWidth)
                .tickFormat("")
            );

        // Create X axis
        svg.append("g")
            .attr("class", "axis")
            .attr("transform", `translate(0,${plotHeight})`)
            .call(d3.axisBottom(xScale));

        // Add X axis label
        svg.append("text")
            .attr("x", plotWidth / 2)
            .attr("y", plotHeight + 50)
            .attr("text-anchor", "middle")
            .style("font-size", "14px")
            .style("fill", "#4a5568")
            .text("Energy Efficiency Rating (Stars)");

        // Create Y axis
        svg.append("g")
            .attr("class", "axis")
            .call(d3.axisLeft(yScale));

        // Add Y axis label
        svg.append("text")
            .attr("transform", "rotate(-90)")
            .attr("x", -plotHeight / 2)
            .attr("y", -45)
            .attr("text-anchor", "middle")
            .style("font-size", "14px")
            .style("fill", "#4a5568")
            .text("Power Consumption (kWh)");

        // Tooltip for hover
        const tooltip = d3.select("body")
            .append("div")
            .attr("class", "tooltip")
            .style("opacity", 0);

        // Add circles for each data point
        svg.selectAll("circle")
            .data(data)
            .enter()
            .append("circle")
            .attr("cx", d => xScale(d.energy_rating))
            .attr("cy", d => yScale(d.power_consumption))
            .attr("r", 6)
            .style("fill", d => colorScale(d.screen_type))
            .style("opacity", 0.7)
            .style("stroke", "white")
            .style("stroke-width", 1.5)
            .on("mouseover", function(event, d) {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr("r", 8)
                    .style("opacity", 1);

                tooltip.transition()
                    .duration(200)
                    .style("opacity", 0.9);

                tooltip.html(`
                    <strong>${d.brand}</strong><br/>
                    Screen Type: ${d.screen_type}<br/>
                    Size: ${d.size_inch}"<br/>
                    Rating: ${d.energy_rating}<br/>
                    Consumption: ${d.power_consumption} kWh/year
                `)
                    .style("left", (event.pageX + 10) + "px")
                    .style("top", (event.pageY - 28) + "px");
            })
            .on("mouseout", function() {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr("r", 6)
                    .style("opacity", 0.7);

                tooltip.transition()
                    .duration(500)
                    .style("opacity", 0);
            });

        // Add legend for the chart
        const legend = svg.append("g")
            .attr("class", "legend")
            .attr("transform", `translate(${plotWidth - 120}, 10)`);

        const techTypes = ["LCD", "LCD (LED)", "OLED"];
        techTypes.forEach((tech, i) => {
            const legendRow = legend.append("g")
                .attr("transform", `translate(0, ${i * 20})`);

            legendRow.append("circle")
                .attr("r", 5)
                .attr("fill", colorScale(tech))
                .attr("opacity", 0.7);

            legendRow.append("text")
                .attr("x", 10)
                .attr("y", 5)
                .style("font-size", "12px")
                .style("fill", "#4a5568")
                .text(tech);
        });

    }).catch(error => {
        console.error("Error loading scatter plot data:", error);
    });
}

// Create scatter plot on load
generateScatterChart();

// Redraw on window resize
window.addEventListener("resize", generateScatterChart);
