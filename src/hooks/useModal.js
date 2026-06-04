import { useState } from 'react';

/**
 * Custom hook to manage modal state
 * 
 * Usage:
 * const { isOpen, modalConfig, showModal, hideModal } = useModal();
 * 
 * showModal({
 *   title: 'Delete Winner',
 *   message: 'Are you sure you want to delete this winner?',
 *   type: 'confirm',
 *   onConfirm: () => handleDelete()
 * });
 */
const useModal = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [modalConfig, setModalConfig] = useState({
        title: '',
        message: '',
        type: 'info',
        confirmText: '',
        cancelText: 'Cancel',
        showCancel: false,
        onConfirm: null
    });

    const showModal = (config) => {
        setModalConfig({
            title: config.title || '',
            message: config.message || '',
            type: config.type || 'info',
            confirmText: config.confirmText || '',
            cancelText: config.cancelText || 'Cancel',
            showCancel: config.showCancel !== undefined ? config.showCancel : false,
            onConfirm: config.onConfirm || null
        });
        setIsOpen(true);
    };

    const hideModal = () => {
        setIsOpen(false);
    };

    return {
        isOpen,
        modalConfig,
        showModal,
        hideModal
    };
};

export default useModal;
