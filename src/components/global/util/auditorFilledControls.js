const hasText = (value) => String(value ?? '').trim().length > 0;

/** The audit control id at the end of a saved id such as "3.2.1.1-792". */
const savedControlId = (saved) => String(saved?.auditControlId ?? '').split('-')[1];

const findSaved = (savedCriteria, number, controlId) =>
    savedCriteria.find((saved) => savedControlId(saved) === String(controlId))
    // Old rows were saved with the control number only
    || savedCriteria.find((saved) => !savedControlId(saved) && saved?.auditControlId === number);

/**
 * Keeps only the audit controls the auditor filled, and drops the sections left empty.
 * Every item gets its `number` in the full list, so it stays the same as on the auditor's page,
 * and every control gets the auditor's entry as `saved`.
 */
export const getAuditorFilledControls = (criteriaList, savedCriteria) => {
    const filled = (Array.isArray(savedCriteria) ? savedCriteria : []).filter(
        (saved) => hasText(saved?.remarks) || hasText(saved?.compliance) || hasText(saved?.document)
    );

    return criteriaList
        .map((criteria, criteriaIndex) => {
            const criteriaNumber = `3.${criteriaIndex + 1}`;
            const auditSubCriteria = (criteria.auditSubCriteria || [])
                .map((subCriteria, subIndex) => {
                    const subNumber = `${criteriaNumber}.${subIndex + 1}`;
                    let counter = 0;
                    const auditParameterPayload = (subCriteria.auditParameterPayload || [])
                        .map((parameter) => ({
                            ...parameter,
                            auditControlPayload: (parameter.auditControlPayload || [])
                                .map((control) => {
                                    counter += 1;
                                    const number = `${subNumber}.${counter}`;
                                    return { ...control, number, saved: findSaved(filled, number, control.auditControllId) };
                                })
                                .filter((control) => control.saved),
                        }))
                        .filter((parameter) => parameter.auditControlPayload.length > 0);
                    return { ...subCriteria, number: subNumber, auditParameterPayload };
                })
                .filter((subCriteria) => subCriteria.auditParameterPayload.length > 0);
            return { ...criteria, number: criteriaNumber, auditSubCriteria };
        })
        .filter((criteria) => criteria.auditSubCriteria.length > 0);
};
