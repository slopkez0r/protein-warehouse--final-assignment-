import {Stack, Card} from "@mantine/core";
import Plot from "react-plotly.js";

export const SunburstChart = ({ids, labels, parents, values}) => {
    return(
        <Card>
            <Stack>
                <h2>Protein Distribution</h2>
                <Plot
                    data={[
                        {
                            type: "sunburst",
                            ids,
                            labels,
                            parents,
                            values,
                            branchvalues: "total",
                            maxdepth: 4,
                            insidetextorientation: "radial",
                            outsidetextfont: {
                                size: 20,
                                color: "#377eb8"
                            }
                        }
                    ]}
                    layout={{
                        width: 900,
                        height: 700
                    }}
                />
            </Stack>
        </Card>
    );
};