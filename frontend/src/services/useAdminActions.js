import { useState } from 'react';
import adminService from './adminService';
import { toast } from 'react-hot-toast';

export const useAdminActions = (refreshData) => {
    const [loadingId, setLoadingId] = useState(null);

    const performAction = async (id, type, action, extraData = {}) => {
        setLoadingId(`${id}-${action}`);
        try {
            const res = await adminService.handleRequestAction(id, type, action, extraData);
            toast.success(res.message);
            if (refreshData) refreshData();
        } catch (err) {
            toast.error(err.response?.data?.message || "Error occurred");
        } finally {
            setLoadingId(null);
        }
    };

    return { performAction, loadingId };
};