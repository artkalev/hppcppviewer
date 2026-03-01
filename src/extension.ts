import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

export function activate(context: vscode.ExtensionContext) {
    console.log('HppCppViewer extension is active');

    const disposable = vscode.window.onDidChangeActiveTextEditor(async editor => {
        if (!editor) {
            return;
        }

        const doc = editor.document;
        const filePath = doc.fileName;
        const ext = path.extname(filePath);

        // Only handle .cpp and .hpp files
        if (ext !== '.cpp' && ext !== '.hpp') {
            return;
        }

        console.log(`Detected file: ${filePath}`);

        const dir = path.dirname(filePath);
        const basename = path.basename(filePath, ext);
        
        let hppPath = '';
        let cppPath = '';
        
        if (ext === '.cpp') {
            cppPath = filePath;
            hppPath = path.join(dir, basename + '.hpp');
        } else {
            hppPath = filePath;
            cppPath = path.join(dir, basename + '.cpp');
        }
        
        // Check if both files exist
        if (!fs.existsSync(hppPath)) {
            console.log(`HPP file not found: ${hppPath}`);
            return;
        }
        if (!fs.existsSync(cppPath)) {
            console.log(`CPP file not found: ${cppPath}`);
            return;
        }

        // Check if files are already visible in the correct columns
        const visibleEditors = vscode.window.visibleTextEditors;
        const isHppVisible = visibleEditors.some(e => e.document.fileName === hppPath && e.viewColumn === vscode.ViewColumn.One);
        const isCppVisible = visibleEditors.some(e => e.document.fileName === cppPath && e.viewColumn === vscode.ViewColumn.Two);

        if (isHppVisible && isCppVisible) {
            console.log('Both files already visible in correct columns');
            return;
        }

        const hppUri = vscode.Uri.file(hppPath);
        const cppUri = vscode.Uri.file(cppPath);

        console.log(`Opening split view. HPP: ${hppPath}, CPP: ${cppPath}`);

        try {
            // Enforce: HPP on Left (One), CPP on Right (Two)
            if (ext === '.cpp') {
                // User clicked CPP. We want to end up focusing CPP.
                // Open HPP in Column 1 (background)
                await vscode.window.showTextDocument(hppUri, { viewColumn: vscode.ViewColumn.One, preserveFocus: true });
                // Open CPP in Column 2 (foreground)
                await vscode.window.showTextDocument(cppUri, { viewColumn: vscode.ViewColumn.Two, preserveFocus: false });
            } else {
                // User clicked HPP. We want to end up focusing HPP.
                // Open CPP in Column 2 (background)
                await vscode.window.showTextDocument(cppUri, { viewColumn: vscode.ViewColumn.Two, preserveFocus: true });
                // Open HPP in Column 1 (foreground)
                await vscode.window.showTextDocument(hppUri, { viewColumn: vscode.ViewColumn.One, preserveFocus: false });
            }
        } catch (error) {
            console.error('Error opening documents:', error);
        }
    });

    context.subscriptions.push(disposable);
}

export function deactivate() {}
