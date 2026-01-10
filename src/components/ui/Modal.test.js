import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Modal from './Modal';

describe('Modal Component', () => {
    const onClose = jest.fn();

    beforeEach(() => {
        onClose.mockClear();
    });

    test('renders correctly when open', () => {
        render(
            <Modal isOpen={true} onClose={onClose} title="Test Modal">
                <p>Modal Content</p>
            </Modal>
        );

        expect(screen.getByText('Test Modal')).toBeInTheDocument();
        expect(screen.getByText('Modal Content')).toBeInTheDocument();
    });

    test('does not render when closed', () => {
        render(
            <Modal isOpen={false} onClose={onClose} title="Test Modal">
                <p>Modal Content</p>
            </Modal>
        );

        expect(screen.queryByText('Test Modal')).not.toBeInTheDocument();
    });

    test('calls onClose when close button is clicked', () => {
        render(
            <Modal isOpen={true} onClose={onClose} title="Test Modal">
                <p>Modal Content</p>
            </Modal>
        );

        fireEvent.click(screen.getByLabelText('Close modal'));
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    test('close button has aria-label', () => {
        render(
            <Modal isOpen={true} onClose={onClose} title="Test Modal">
                <p>Modal Content</p>
            </Modal>
        );

        expect(screen.getByLabelText('Close modal')).toBeInTheDocument();
    });

    test('calls onClose when Escape key is pressed', () => {
        render(
            <Modal isOpen={true} onClose={onClose} title="Test Modal">
                <p>Modal Content</p>
            </Modal>
        );

        fireEvent.keyDown(window, { key: 'Escape' });
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    test('has correct accessibility attributes', () => {
        render(
            <Modal isOpen={true} onClose={onClose} title="Test Modal">
                <p>Modal Content</p>
            </Modal>
        );

        const dialog = screen.getByRole('dialog');
        expect(dialog).toBeInTheDocument();
        expect(dialog).toHaveAttribute('aria-modal', 'true');

        const titleId = dialog.getAttribute('aria-labelledby');
        expect(titleId).toBeTruthy();
        const titleElement = document.getElementById(titleId);
        expect(titleElement).toBeInTheDocument();
        expect(titleElement).toHaveTextContent('Test Modal');
    });

    test('closes when backdrop is clicked', () => {
        render(
            <Modal isOpen={true} onClose={onClose} title="Test Modal">
                <p>Modal Content</p>
            </Modal>
        );

        // The backdrop is the outer div. Since we don't have a specific role or test ID for it,
        // we can find it by finding the parent of the dialog.
        // Or better, we can assume the backdrop is the element with the onClick handler.
        // But since we can't easily select by onClick, we can look for the class or structure.
        // The dialog is inside the backdrop.

        const dialog = screen.getByRole('dialog');
        const backdrop = dialog.parentElement;

        fireEvent.click(backdrop);
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    test('does not close when content is clicked', () => {
        render(
            <Modal isOpen={true} onClose={onClose} title="Test Modal">
                <p>Modal Content</p>
            </Modal>
        );

        const dialog = screen.getByRole('dialog');
        fireEvent.click(dialog);
        expect(onClose).not.toHaveBeenCalled();
    });
});
