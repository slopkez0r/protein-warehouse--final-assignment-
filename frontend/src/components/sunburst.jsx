import { Stack, Card } from "@mantine/core";
import Plot from "react-plotly.js";

export const SunburstChart = ({ ids, labels, parents, values }) => {
    return (
        <Card className="sunburst-card" radius="md" withBorder>
            <Stack gap="md">
                <div className="chart-header">
                    <span className="chart-title">PROTEIN DISTRIBUTION BY ORGANISM</span>
                    <button type="button" className="chart-link">VIEW ALL</button>
                </div>

                <div className="sunburst-wrap sunburst-plot">
                    <Plot
                        data={[
                            {
                                type: "sunburst",
                                ids,
                                labels,
                                parents,
                                values,
                                branchvalues: "total",
                                sort: false,
                                maxdepth: 4,
                                insidetextorientation: "radial",
                                textinfo: "label",
                                hovertemplate: "%{label}<br>%{value}<extra></extra>",
                                opacity: 0.96,
                                root: {
                                    color: "#02131d"
                                },
                                marker: {
                                    line: {
                                        width: 1.6,
                                        color: "rgba(220, 232, 243, 0.18)"
                                    },
                                    colors: [
                                        "#5eead4",
                                        "#40cbb7",
                                        "#2aa998",
                                        "#6ee7b7",
                                        "#a78bfa",
                                        "#8b5cf6",
                                        "#f5c96a",
                                        "#f59e0b",
                                        "#cbd5e1"
                                    ]
                                },
                                leaf: {
                                    opacity: 1
                                },
                                outsidetextfont: {
                                    size: 16,
                                    color: "rgba(223, 236, 246, 0.95)"
                                },
                                textfont: {
                                    family: "Plus Jakarta Sans, sans-serif",
                                    size: 15,
                                    color: "rgba(223, 236, 246, 0.95)"
                                }
                            }
                        ]}
                        layout={{
                            width: 820,
                            height: 560,
                            margin: { l: 30, r: 30, t: 10, b: 10 },
                            paper_bgcolor: "rgba(0,0,0,0)",
                            plot_bgcolor: "rgba(0,0,0,0)",
                            font: {
                                family: "Plus Jakarta Sans, sans-serif",
                                color: "#dfeaf5"
                            },
                            uniformtext: {
                                minsize: 10,
                                mode: "hide"
                            },
                            showlegend: false,
                            transition: {
                                duration: 900,
                                easing: "cubic-in-out"
                            },
                            hoverlabel: {
                                bgcolor: "rgba(7, 19, 27, 0.96)",
                                bordercolor: "rgba(94, 234, 212, 0.4)",
                                font: {
                                    color: "#eaf2fb",
                                    family: "Plus Jakarta Sans, sans-serif"
                                }
                            }
                        }}
                        config={{
                            displayModeBar: false,
                            responsive: true,
                            scrollZoom: false
                        }}
                        style={{ width: "100%", height: "100%" }}
                    />
                </div>
            </Stack>
        </Card>
    );
};