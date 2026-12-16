let requestHeaders = null;

/**
 * Sends the requests started by fn with these headers instead of the annual audit
 * or renewal that is open on the page. Only the requests fn starts immediately are
 * affected, not those after an await.
 */
export const withRequestHeaders = (headers, fn) => {
    const previous = requestHeaders;
    requestHeaders = headers;
    try {
        return fn();
    } finally {
        requestHeaders = previous;
    }
};

export const getRequestHeaders = () => requestHeaders;
