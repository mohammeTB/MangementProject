<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        @page { margin: 0; }
        body {
            font-family: 'Helvetica', 'Arial', sans-serif;
            background-color: #0f172a; /* لون غامق فخم */
            color: #f8fafc;
            margin: 0;
            padding: 0;
        }

        .wrapper {
            padding: 40px;
            position: relative;
        }

        /* خطوط زينة ف الجنب */
        .sidebar-accent {
            position: absolute;
            left: 0;
            top: 0;
            bottom: 0;
            width: 8px;
            background: linear-gradient(to bottom, #06b6d4, #3b82f6);
        }

        /* Header */
        .header-table {
            width: 100%;
            margin-bottom: 40px;
        }
        .company-name {
            font-size: 26px;
            font-weight: 900;
            letter-spacing: -1px;
            color: #ffffff;
            text-transform: uppercase;
        }
        .company-name span { color: #06b6d4; }
        .document-title {
            text-align: right;
            font-size: 10px;
            letter-spacing: 2px;
            color: #94a3b8;
            text-transform: uppercase;
        }

        /* بطاقة المعلومات */
        .info-container {
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.05);
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 30px;
        }
        .info-table { width: 100%; }
        .label {
            color: #64748b;
            font-size: 9px;
            text-transform: uppercase;
            font-weight: bold;
            margin-bottom: 3px;
        }
        .value {
            color: #f1f5f9;
            font-size: 13px;
            font-weight: 600;
        }

        /* جدول الخلصة */
        .salary-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        .salary-table th {
            text-align: left;
            background: rgba(6, 182, 212, 0.1);
            color: #22d3ee;
            padding: 12px 15px;
            font-size: 10px;
            text-transform: uppercase;
            border-bottom: 2px solid #06b6d4;
        }
        .salary-table td {
            padding: 15px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.03);
            font-size: 13px;
        }
        .amount {
            text-align: right;
            font-weight: bold;
            color: #ffffff;
        }

        /* الصندوق النهائي (Total) */
        .net-pay-section {
            margin-top: 40px;
            width: 100%;
        }
        .total-box {
            background: #06b6d4;
            color: #000000;
            padding: 20px;
            border-radius: 12px;
            text-align: right;
        }
        .total-label {
            font-size: 11px;
            font-weight: 900;
            text-transform: uppercase;
            opacity: 0.8;
        }
        .total-amount {
            font-size: 28px;
            font-weight: 900;
        }

        /* Footer */
        .footer {
            margin-top: 60px;
            font-size: 9px;
            color: #475569;
            text-align: center;
        }
        .qr-code-placeholder {
            margin-top: 20px;
            text-align: right;
            font-size: 8px;
            color: #1e293b;
        }
    </style>
</head>
<body>
    <div class="sidebar-accent"></div>
    
    <div class="wrapper">
        <table class="header-table">
            <tr>
                <td class="company-name">Creative<span>Studio</span></td>
                <td class="document-title">Official Payment Document<br>ID: PAY-{{ rand(1000, 9999) }}</td>
            </tr>
        </table>

        <div class="info-container">
            <table class="info-table">
                <tr>
                    <td width="40%">
                        <div class="label">Employee Name</div>
                        <div class="value">{{ $name }}</div>
                    </td>
                    <td width="35%">
                        <div class="label">Position</div>
                        <div class="value">{{ $role }}</div>
                    </td>
                    <td width="25%">
                        <div class="label">Period</div>
                        <div class="value">{{ $date }}</div>
                    </td>
                </tr>
            </table>
        </div>

        <table class="salary-table">
            <thead>
                <tr>
                    <th>Earning Description</th>
                    <th style="text-align: right;">Amount (DH)</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Basic Salary Agreement</td>
                    <td class="amount">{{ number_format($base_salary, 2) }}</td>
                </tr>
                <tr>
                    <td style="color: #64748b;">Fixed Technical Allowance</td>
                    <td class="amount" style="color: #64748b;">0.00</td>
                </tr>
            </tbody>
        </table>

        <table class="net-pay-section">
            <tr>
                <td width="60%">
                    <div style="font-size: 10px; color: #475569;">
                        Note: This payslip is electronically generated by Creative Studio ERP. 
                        No physical signature is required for validation.
                    </div>
                </td>
                <td width="40%">
                    <div class="total-box">
                        <div class="total-label">Total Net to Pay</div>
                        <div class="total-amount">{{ number_format($base_salary, 2) }} <span style="font-size: 14px;">MAD</span></div>
                    </div>
                </td>
            </tr>
        </table>

        <div class="footer">
            <p>© 2026 Creative Studio Inc. | Private & Confidential</p>
            <div style="margin-top: 10px; opacity: 0.5;">
                Verification Code: {{ md5($name . $date) }}
            </div>
        </div>
    </div>
</body>
</html>