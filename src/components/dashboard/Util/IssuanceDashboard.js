import { Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import Grid from '@mui/material/Grid2';
import { encrypt } from '../../global/util/EncryptDecrypt';
import { timeStampToDate } from '../../global/util/TimestampConverter';
import CustomMultiselect from '../../global/util/CustomMultiselect';
import CustomAreaChart from './CustomAreaChart';
import CustomBarChart from './CustomBarChart';
import CustomPieChart from './CustomPieChart';
import ChartCard from './ChartCard';
import DashboardInfoCard from './DashboardInfoCard';
import WelcomeBanner from './WelcomeBanner';

// One colour per series in every chart
const SERIES_COLORS = ['#7C3AED', '#2563EB'];

export const chartGrid = { display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' } };

const cell = { border: 1, borderColor: 'tablecolor.border', p: 1 };
const headCell = { ...cell, fontWeight: 'bold' };
const headRow = { backgroundColor: 'tablecolor.main', color: 'tablecolor.text' };

const seriesTotal = (seriesList, name) =>
    (seriesList?.find((series) => series.name === name)?.data || []).reduce((total, count) => total + Number(count || 0), 0);

/** White strip holding the dashboard filters. Children are `FilterField`s. */
export const FilterBar = ({ count, children }) => (
    <Box
        sx={{
            display: 'grid',
            gap: 1.5,
            p: 2,
            borderRadius: '8px',
            backgroundColor: 'formcolor.main',
            color: 'formcolor.text',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', lg: `repeat(${count}, minmax(0, 1fr))` },
        }}
    >
        {children}
    </Box>
);

export const FilterField = ({ label, children }) => (
    <Box sx={{ minWidth: 0 }}>
        <Box sx={{ mb: 0.75, fontSize: '14px', fontWeight: 600 }}>{label}</Box>
        {children}
    </Box>
);

/**
 * Layout shared by the Admin, CCA, CCA Officer and Licensee dashboards.
 * Each role page loads its own data and passes it in.
 *
 * cards:   [{ label, value, icon, bgColor, chartColor, onClick, series }]
 *          series names the issuance series whose filtered total the summary charts show
 * filters: [{ name, items, onChange }] - applied to the issuance charts
 */
const IssuanceDashboard = ({ id, cards, filters, graphData, ekycModes = [], showCAChart = true, licensingTitle = 'CA With Year of Licensing', ekycTitle = 'ESP-wise approval of eKYC modes', showESPNames = true }) => {
    const labels = cards.map((card) => card.label);
    // The cards keep the overall totals; the summary charts follow the filters where they can.
    const values = cards.map((card) => (card.series ? seriesTotal(graphData?.monthwise, card.series) : card.value));
    const overallLabels = cards.filter((card) => !card.series).map((card) => card.label).join(' and ');
    const colors = cards.map((card) => card.chartColor);
    const filterNames = filters.map((filter) => filter.name).join(', ').replace(/, ([^,]*)$/, ' & $1');
    const ekycApprovals = graphData?.espEkycModeApproved || [];

    return (
        <Box component="div" sx={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: '14px' }}>
            <WelcomeBanner />

            <Grid container spacing={2}>
                {cards.map(({ chartColor, series, ...card }) => <DashboardInfoCard key={card.label} {...card} />)}
            </Grid>

            <Box component="section" aria-labelledby={`${id}-filter-title`}>
                <Box component="h2" id={`${id}-filter-title`} sx={{ m: 0, mb: 1, fontSize: '16px', fontWeight: 600 }}>
                    View Data by {filterNames}
                </Box>
                <FilterBar count={filters.length}>
                    {filters.map(({ name, items, onChange }) => (
                        <FilterField key={name} label={`Select ${name}`}>
                            <CustomMultiselect
                                items={items}
                                label=""
                                placeholder={`Select ${name}`}
                                selectAllLabel="Select All"
                                onChange={onChange}
                                selectAllByDefault={true}
                            />
                        </FilterField>
                    ))}
                </FilterBar>
            </Box>

            <Box sx={chartGrid}>
                <ChartCard title="DSC and eSign Issuances by Year">
                    <CustomAreaChart series={graphData?.yearwise || []} categories={graphData?.years || []} colors={SERIES_COLORS} id={`${id}year`} legend={true} />
                </ChartCard>
                <ChartCard title="DSC and eSign Issuances by Months">
                    <CustomBarChart series={graphData?.monthwise || []} categories={graphData?.months || []} filltype="solid" colors={SERIES_COLORS} id={`${id}month`} stacked={true} legend={true} horizontal={true} />
                </ChartCard>
                {showCAChart && (
                    <ChartCard title="DSC and eSign Issuances by CA">
                        <CustomAreaChart series={graphData?.cawise || []} categories={graphData?.ca || []} colors={SERIES_COLORS} id={`${id}ca`} legend={true} />
                    </ChartCard>
                )}
                <ChartCard title="DSC and eSign Issuances by State">
                    <CustomAreaChart series={graphData?.statewise || []} categories={graphData?.states || []} colors={SERIES_COLORS} id={`${id}state`} legend={true} />
                </ChartCard>

                <ChartCard title={licensingTitle} scroll>
                    {(graphData?.cayoflicensing || []).map((item, index) => (
                        <Box key={item.caName || index} sx={{ mb: 3 }}>
                            <Box sx={{ mb: 1, fontWeight: 700, overflowWrap: 'anywhere' }}>{showCAChart && `${index + 1}. `}{item.caName}</Box>
                            <TableContainer>
                                <Table size="small" sx={{ minWidth: 480 }}>
                                    <TableHead>
                                        <TableRow sx={headRow}>
                                            <TableCell sx={{ ...headCell, width: '70px' }}>Sl. No.</TableCell>
                                            <TableCell sx={headCell}>Date of grant of Licence</TableCell>
                                            <TableCell sx={headCell}>Licence Valid upto</TableCell>
                                            <TableCell sx={headCell}>License Number</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {item?.caLicense?.map((license, i) => (
                                            <TableRow key={license?.certificateNumber || i}>
                                                <TableCell sx={cell}>{i + 1}</TableCell>
                                                <TableCell sx={cell}>{license?.validFrom ? timeStampToDate(license.validFrom) : '-'}</TableCell>
                                                <TableCell sx={cell}>{license?.validTo ? timeStampToDate(license.validTo) : '-'}</TableCell>
                                                <TableCell sx={cell}>{license?.certificateNumber || '-'}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    ))}
                </ChartCard>

                {(showESPNames || ekycApprovals.length > 0) && (
                    <ChartCard title={ekycTitle} scroll>
                        <TableContainer>
                            <Table size="small" sx={{ minWidth: 480 }}>
                                <TableHead>
                                    <TableRow sx={headRow}>
                                        {showESPNames && <TableCell sx={{ ...headCell, width: '70px' }}>Sl. No.</TableCell>}
                                        {showESPNames && <TableCell sx={headCell}>ESP Name</TableCell>}
                                        {ekycModes?.map((mode, index) => (
                                            <TableCell key={mode.ekycModeId || index} sx={headCell}>{mode.ekycModeTitle}</TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {ekycApprovals.map((approval, i) => (
                                        <TableRow key={approval.espUserName || i}>
                                            {showESPNames && <TableCell sx={cell}>{i + 1}</TableCell>}
                                            {showESPNames && <TableCell sx={cell}>{approval.espUserName}</TableCell>}
                                            {ekycModes?.map((mode, index) => (
                                                <TableCell key={mode.ekycModeId || index} sx={cell}>
                                                    {approval?.ekycModeApproved?.indexOf(encrypt(mode.ekycModeId)) > -1 ? 'Yes' : 'No'}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </ChartCard>
                )}
            </Box>

            <Box sx={chartGrid}>
                <ChartCard title="Issuance Summary">
                    <CustomBarChart
                        series={[{ name: 'Count', data: values }]}
                        categories={labels}
                        colors={colors}
                        filltype="solid"
                        height={320}
                        id={`${id}bar`}
                        distributed={true}
                        rotationDegree={-45}
                    />
                </ChartCard>
                <ChartCard title="Share of Totals">
                    <CustomPieChart series={values} categories={labels} colors={colors} height={320} id={`${id}pie`} legend={true} type="donut" />
                </ChartCard>
            </Box>
            <Box component="p" role="note" sx={{ m: 0, fontWeight: 700 }}>
                Note: In Issuance Summary and Share of Totals, DSC and eSign figures follow the filters. {overallLabels} {cards.filter((card) => !card.series).length > 1 ? 'are overall totals' : 'is an overall total'}.
            </Box>
        </Box>
    );
};

export default IssuanceDashboard;
