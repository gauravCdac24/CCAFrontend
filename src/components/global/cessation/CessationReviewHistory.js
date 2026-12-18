import React, { useState } from 'react';
import { Box, Chip, Collapse, Grid, IconButton, TextField, Typography } from '@mui/material';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DownloadButton from '../common/DownloadButton';
import dateFormatter from '../util/DateFormatter';

const RemarksField = ({ label, value }) => (
    <Grid item xs={12}>
        <Typography variant="h6" fontWeight="bold" sx={{ mt: 2 }}>{label}</Typography>
        <TextField multiline rows={3} sx={{ width: '100%', mt: 1 }} disabled value={value} />
    </Grid>
);

/**
 * Past scrutiny rounds of a cessation application. Each round shows the checklist items marked for
 * correction in that round (not the current one) and the remarks of the O/o CCA and of the CCA.
 */
const CessationReviewHistory = ({ reviews, flaggedItemsByReview, checklist, undertakings, onDownload }) => {
    const [open, setOpen] = useState({});
    const list = Array.isArray(reviews) ? reviews : [];
    const documents = Array.isArray(undertakings) ? undertakings : [];

    if (list.length === 0) {
        return <Box sx={{ textAlign: 'center', mt: 4 }}>No Previous Reviews Found</Box>;
    }

    return list.map((review, index) => {
        const reviewKey = review.reviewId ?? index;
        const flagged = new Set(((flaggedItemsByReview || {})[review.reviewId] || []).map((id) => String(id)));
        const reviewedBy = review.ccaRemarks ? 'O/o CCA and CCA' : 'O/o CCA';
        const isOpen = open[reviewKey] ?? index === 0;

        return (
            <Box sx={{ mb: 1, pb: 2, color: 'primary.text' }} key={reviewKey}>
                <Box
                    sx={{
                        display: 'flex', alignItems: 'center', backgroundColor: 'primary.main', p: 1, borderRadius: '5px',
                        boxShadow: 'rgba(0, 0, 0, 0.12) 0px 1px 3px, rgba(0, 0, 0, 0.24) 0px 1px 2px', cursor: 'pointer',
                    }}
                    onClick={() => setOpen((prev) => ({ ...prev, [reviewKey]: !isOpen }))}
                >
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                        Reviewed on {dateFormatter(review.updated || review.created)} by {reviewedBy}
                        {flagged.size > 0 ? ` (${flagged.size} document(s) sent back for correction)` : ''}
                    </Typography>
                    <IconButton aria-label={isOpen ? 'Collapse review' : 'Expand review'} sx={{ color: 'primary.text' }}>
                        {isOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    </IconButton>
                </Box>

                <Collapse in={isOpen} sx={{ pl: 1, pr: 1, backgroundColor: 'formcolor.main', color: 'bodycolor.text' }}>
                    <Grid container spacing={2} sx={{ pt: 1 }}>
                        {Object.keys(checklist).map((key) => {
                            const item = checklist[key];
                            const document = documents.find((doc) => String(doc.undertakingId) === String(item.id));
                            const needsCorrection = flagged.has(String(item.id));
                            return (
                                <Grid item xs={12} key={item.id}>
                                    <Grid container spacing={2} alignItems="center">
                                        <Grid item xs={12} sm={7}>
                                            <Typography fontWeight="bold">{`${item.id}. ${item.label}`}</Typography>
                                        </Grid>
                                        <Grid item xs={8} sm={3}>
                                            {document ? (
                                                <DownloadButton onClick={() => onDownload(document.appUndertakingId)}>Download Document</DownloadButton>
                                            ) : (
                                                <Typography variant="body2" color="textSecondary">No Document Available</Typography>
                                            )}
                                        </Grid>
                                        <Grid item xs={4} sm={2}>
                                            <Chip
                                                size="small"
                                                color={needsCorrection ? 'error' : 'success'}
                                                variant={needsCorrection ? 'filled' : 'outlined'}
                                                label={needsCorrection ? 'Needs correction' : 'Accepted'}
                                            />
                                        </Grid>
                                    </Grid>
                                </Grid>
                            );
                        })}
                        <RemarksField label="Remarks by O/o CCA" value={review.remarks || '-'} />
                        {review.ccaRemarks && <RemarksField label="Remarks by CCA" value={review.ccaRemarks} />}
                    </Grid>
                </Collapse>
            </Box>
        );
    });
};

export default CessationReviewHistory;
