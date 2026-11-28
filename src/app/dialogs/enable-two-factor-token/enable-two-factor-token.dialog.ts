import { ChangeDetectionStrategy, Component, ElementRef, inject, model, OnInit, signal, viewChild } from '@angular/core';
import { Clipboard } from '@angular/cdk/clipboard';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { MatDialogRef, MatDialogTitle, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import QRCodeStyling from 'qr-code-styling';
import { TwoFactorToken } from 'src/app/models/two-factor-token';
import { MessagesService } from 'src/app/services/common/messages.service';
import { AccountService } from 'src/app/services/http/account.service';
import { FormsModule } from '@angular/forms';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { MatFormField, MatLabel, MatError, MatSuffix } from '@angular/material/form-field';
import { InputActivityDirective } from '../../directives/input-activity.directive';
import { MatInput } from '@angular/material/input';
import { MatDivider } from '@angular/material/list';
import { MatButton } from '@angular/material/button';

@Component({
    selector: 'app-enable-two-factor-token-dialog',
    templateUrl: 'enable-two-factor-token.dialog.html',
    styleUrls: ['enable-two-factor-token.dialog.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, MatDialogTitle, CdkScrollable, MatDialogContent, MatFormField, MatLabel, InputActivityDirective, MatInput, MatError, MatSuffix, MatDivider, MatDialogActions, MatButton, TranslatePipe]
})
export class EnableTwoFactorTokenDialog implements OnInit {
    protected twoFactorToken = signal<TwoFactorToken | undefined>(undefined);
    protected code = model('');

    private qrCode?: QRCodeStyling;
    private canvas = viewChild<ElementRef<HTMLCanvasElement> | undefined>('canvas');
    
    private accountService = inject(AccountService);
    private clipboard = inject(Clipboard);
    private messageService = inject(MessagesService);
    private dialogRef = inject(MatDialogRef<EnableTwoFactorTokenDialog>);
    private translateService = inject(TranslateService);

    async ngOnInit(): Promise<void> {
        const downloadedToken = await this.accountService.getTwoFactorToken();
        this.twoFactorToken.set(downloadedToken);

            this.qrCode = new QRCodeStyling({
                width: 180,
                height: 180,
                type: 'svg',
                data: downloadedToken.url,
                margin: 0,
                qrOptions: {
                    typeNumber: 0,
                    mode: 'Byte',
                    errorCorrectionLevel: 'Q'
                },
                imageOptions: {
                    hideBackgroundDots: true,
                    imageSize: 0.4,
                    margin: 20,
                    crossOrigin: 'anonymous',
                },
                dotsOptions: {
                    color: '#000000',
                    type: 'rounded'
                },
                backgroundOptions: {
                    color: '#ffffff'
                },
                cornersSquareOptions: {
                    color: '#000000',
                    type: 'extra-rounded'
                },
                cornersDotOptions: {
                    color: '#000000',
                    type: 'dot'
                }
            });
          
            const internalCanvas = this.canvas();
            if (internalCanvas) {
                this.qrCode.append(internalCanvas.nativeElement);
            }
    }

    protected copySetupKey(key: string): void {
        this.copyToClipboard(key, 'dialogs.enableTwoFactorToken.messages.setupKeyCopied');
    }

    protected copyBackupCodes(codes: string[]): void {
        this.copyToClipboard(codes.join('\n'), 'dialogs.enableTwoFactorToken.messages.backupCodesCopied');
    }

    protected onNoClick(): void {
        this.dialogRef.close();
    }

    protected async onSubmit(): Promise<void> {
        try {
            await this.accountService.enableTwoFactorToken(this.code());
            this.messageService.showSuccess(this.translateService.instant('dialogs.enableTwoFactorToken.messages.twoFactorAuthenticationEnabled'));
            this.dialogRef.close({});
        } catch (error) {
            console.error(error);
            this.messageService.showServerError(error);
        }
    }

    private copyToClipboard(text: string, messageKey: string): void {
        if (this.clipboard.copy(text)) {
            this.messageService.showSuccess(this.translateService.instant(messageKey));
        }
    }
}
