import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import './AlertModal.css';

const AlertModal = ({
    isOpen,
    onClose,
    onConfirm,
    type = 'info',
    title,
    message,
    confirmText,
    cancelText,
    showCancel = false
}) => {
    if (!isOpen) return null;

    const getIcon = () => {
        switch (type) {
            case 'success': return <CheckCircle size={40} color="#22c55e" />;
            case 'error': return <XCircle size={40} color="#ef4444" />;
            case 'warning': return <AlertTriangle size={40} color="#f59e0b" />;
            case 'confirm': return <AlertTriangle size={40} color="#3b82f6" />;
            default: return <Info size={40} color="#3b82f6" />;
        }
    };

    const getIconBg = () => {
        switch (type) {
            case 'success': return 'rgba(34, 197, 94, 0.1)';
            case 'error': return 'rgba(239, 68, 68, 0.1)';
            case 'warning': return 'rgba(245, 158, 11, 0.1)';
            case 'confirm': return 'rgba(59, 130, 246, 0.1)';
            default: return 'rgba(59, 130, 246, 0.1)';
        }
    };

    return (
        <AnimatePresence>
            <div className="alert-modal-overlay" onClick={onClose}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="alert-modal"
                    onClick={e => e.stopPropagation()}
                >
                    <button className="alert-close-btn" onClick={onClose}>
                        <X size={18} />
                    </button>

                    <div className="alert-modal-icon" style={{ backgroundColor: getIconBg() }}>
                        {getIcon()}
                    </div>

                    <h3 className="alert-modal-title">{title}</h3>
                    <p className="alert-modal-message">{message}</p>

                    <div className="alert-modal-actions">
                        {showCancel && (
                            <button className="alert-btn-cancel" onClick={onClose}>
                                {cancelText || 'Cancel'}
                            </button>
                        )}
                        <button
                            className={`alert-btn-confirm alert-btn-${type}`}
                            onClick={() => {
                                if (onConfirm) onConfirm();
                                onClose();
                            }}
                        >
                            {confirmText || 'OK'}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default AlertModal;
