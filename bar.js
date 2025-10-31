// Bar Chart: Mean Energy Consumption by Screen Technology
function createBarChart() {
    const margin = { top: 20, right: 30, bottom: 50, left: 60 };
    const container = d3.select("#bar-chart");
    const containerWidth = container.node().getBoundingClientRect().width;
    const width = containerWidth - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    container.selectAll("*").remove();

    const svg = container
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    d3.csv("Ex5_TV_energy_55inchtv_byScreenType.csv").then(data => {
        data.forEach(d => {
            d.ScreenTech = d.Screen_Tech;
            d.MeanConsumption = +d["Mean(Labelled energy consumption (kWh/year))"];
        });

        const xScale = d3.scaleBand()
            .domain(data.map(d => d.ScreenTech))
            .range([0, width])
            .padding(0.25);

        const yScale = d3.scaleLinear()
            .domain([0, d3.max(data, d => d.MeanConsumption) + 50])
            .range([height, 0]);

        // Different colors from friend's version
        const colorScale = d3.scaleOrdinal()
            .domain(["LCD", "LED", "OLED"])
            .range(["#e74c3c", "#3498db", "#9b59b6"]);

        svg.append("g")
            .attr("class", "grid")
            .attr("opacity", 0.1)
            .call(d3.axisLeft(yScale)
                .tickSize(-width)
                .tickFormat("")
            );

        svg.append("g")
            .attr("class", "axis")
            .attr("transform", `translate(0,${height})`)
            .call(d3.axisBottom(xScale));

        svg.append("text")
            .attr("x", width / 2)
            .attr("y", height + 40)
            .attr("text-anchor", "middle")
            .style("font-size", "14px")
            .style("fill", "#4a5568")
            .text("Screen Technology");

        svg.append("g")
            .attr("class", "axis")
            .call(d3.axisLeft(yScale));

        svg.append("text")
            .attr("transform", "rotate(-90)")
            .attr("x", -height / 2)
            .attr("y", -45)
            .attr("text-anchor", "middle")
            .style("font-size", "14px")
            .style("fill", "#4a5568")
            .text("Mean Energy Consumption (kWh/year)");

        const tooltip = d3.select("body")
            .append("div")
            .attr("class", "tooltip")
            .style("opacity", 0);

        svg.selectAll("rect")
            .data(data)
            .enter()
            .append("rect")
            .attr("x", d => xScale(d.ScreenTech))
            .attr("y", height)
            .attr("width", xScale.bandwidth())
            .attr("height", 0)
            .attr("fill", d => colorScale(d.ScreenTech))
            .attr("rx", 5)
            .on("mouseover", function(event, d) {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr("opacity", 0.75);

                tooltip.transition()
                    .duration(200)
                    .style("opacity", 0.9);

                tooltip.html(`
                    <strong>${d.ScreenTech}</strong><br/>
                    Mean Consumption: ${d.MeanConsumption.toFixed(2)} kWh/year
                `)
                    .style("left", (event.pageX + 10) + "px")
                    .style("top", (event.pageY - 28) + "px");
            })
            .on("mouseout", function() {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr("opacity", 1);

                tooltip.transition()
                    .duration(500)
                    .style("opacity", 0);
            })
            .transition()
            .duration(1000)
            .attr("y", d => yScale(d.MeanConsumption))
            .attr("height", d => height - yScale(d.MeanConsumption))
            .delay((d, i) => i * 150);

        svg.selectAll(".label")
            .data(data)
            .enter()
            .append("text")
            .attr("class", "label")
            .attr("x", d => xScale(d.ScreenTech) + xScale.bandwidth() / 2)
            .attr("y", height)
            .attr("text-anchor", "middle")
            .style("font-size", "13px")
            .style("font-weight", "bold")
            .style("fill", "#1a202c")
            .style("opacity", 0)
            .text(d => d.MeanConsumption.toFixed(1))
            .transition()
            .duration(1000)
            .attr("y", d => yScale(d.MeanConsumption) - 10)
            .style("opacity", 1)
            .delay((d, i) => i * 150);

    }).catch(error => {
        console.error("Error loading bar chart data:", error);
    });
}

createBarChart();
window.addEventListener("resize", createBarChart);