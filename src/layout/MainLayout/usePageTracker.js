import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import PrivateTrackerService from '../../service/AdditionalService/PrivateTrackerService';

/** Heading and breadcrumb configured on the server for the current route. */
const usePageTracker = () => {
    const { pathname } = useLocation();
    const { id } = useParams();
    const [items, setItems] = useState([]);

    const idSuffix = id ? '/' + encodeURIComponent(id) : '';

    useEffect(() => {
        let current = true;
        PrivateTrackerService.getTracker(idSuffix ? pathname.replace(idSuffix, '') : pathname)
            .then((response) => current && setItems(Array.isArray(response.data) ? response.data : []))
            .catch(() => current && setItems([]));
        return () => { current = false; };
    }, [pathname, idSuffix]);

    return items.find((item) => pathname === item.path || (idSuffix && pathname === item.path + idSuffix)) || null;
};

export default usePageTracker;
