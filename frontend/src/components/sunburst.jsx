import { Stack, Card } from "@mantine/core";
import { useMemo } from "react";
import Plot from "react-plotly.js";

//base hue per branch (HSL), lightness increases per depth level within that branch
const BRANCH_HUES = [
    { h: 174, s: 62 }, // teal (brand)
    { h: 199, s: 70 }, // sky blue
    { h: 152, s: 55 }, // green
    { h: 187, s: 65 }, // deep cyan
    { h: 217, s: 55 }, // slate blue
    { h: 42,  s: 70 }, // amber
    { h: 265, s: 45 }  // violet
];

function hslToHex(h, s, l){
    s /= 100;
    l /= 100;
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const toHex = (x) => Math.round(255 * x).toString(16).padStart(2, "0");
    return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

//assigns a hue per real branch point (skips chains where a node is the only child of its parent),
//then lightens the same hue as depth increases within that branch
function buildBranchColors(ids, parents){
    const childCount = {};
    for(const parent of parents){
        childCount[parent] = (childCount[parent] ?? 0) + 1;
    }

    const depthOf = {};
    const hueOf = {};
    const branchDepthOf = {};
    let hueIndex = 0;

    for(let i = 0; i < ids.length; i++){
        const id = ids[i];
        const parent = parents[i];

        if(!parent){
            depthOf[id] = 0;
            continue; //root stays uncolored, Plotly uses its own root color
        }

        depthOf[id] = (depthOf[parent] ?? 0) + 1;

        const isNewBranch = (childCount[parent] ?? 0) > 1;
        if(isNewBranch){
            hueOf[id] = BRANCH_HUES[hueIndex % BRANCH_HUES.length];
            branchDepthOf[id] = depthOf[id];
            hueIndex++;
        }else{
            hueOf[id] = hueOf[parent] ?? BRANCH_HUES[hueIndex % BRANCH_HUES.length];
            branchDepthOf[id] = branchDepthOf[parent] ?? depthOf[id];
        }
    }

    const colorOf = {};
    for(const id of Object.keys(hueOf)){
        const { h, s } = hueOf[id];
        const levelsIntoBranch = depthOf[id] - branchDepthOf[id];
        const lightness = Math.min(32 + levelsIntoBranch * 9, 74);
        colorOf[id] = hslToHex(h, s, lightness);
    }

    return colorOf;
}

export const SunburstChart = ({ ids, labels, parents, values }) => {
    const markerColors = useMemo(() => {
        if(!ids?.length){
            return [];
        }
        const colorOf = buildBranchColors(ids, parents);
        return ids.map(id => colorOf[id] ?? "#5eead4");
    }, [ids, parents]);

    return (
        <Card className="sunburst-card" radius="md" withBorder>
            <Stack gap="md">
                <div className="chart-header">
                    <span className="chart-title">PROTEIN DISTRIBUTION BY ORGANISM</span>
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
                                marker: {
                                    colors: markerColors
                                }
                            }
                        ]}
                        layout={{
                            width: 900,
                            height: 900,
                            margin: { l: 0, r: 0, t: 0, b: 0 },
                            paper_bgcolor: "rgba(0,0,0,0)",
                            plot_bgcolor: "rgba(0,0,0,0)",
                            font: {
                                family: "Plus Jakarta Sans, sans-serif",
                                color: "#dfeaf5"
                            }
                        }}
                        config={{
                            displayModeBar: false,
                            responsive: true
                        }}
                        style={{ width: "100%", height: "100%" }}
                    />
                </div>
            </Stack>
        </Card>
    );
};