<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        @page { margin: 0; }
        body {
            font-family: 'Helvetica', 'Arial', sans-serif;
            background-color: #0f172a; /* Dark Navy */
            color: #f8fafc;
            margin: 0;
            padding: 0;
        }
        .container {
            padding: 50px;
        }
        .header {
            width: 100%;
            border-bottom: 2px solid #334155;
            padding-bottom: 30px;
            margin-bottom: 40px;
        }
        .company-logo {
            font-size: 28px;
            font-weight: 900;
            color: #ffffff;
        }
        .company-logo span { color: #3b82f6; }
        .document-type {
            text-align: right;
            text-transform: uppercase;
            letter-spacing: 2px;
            font-size: 12px;
            color: #94a3b8;
        }
        .info-card {
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.05);
            border-radius: 15px;
            padding: 20px;
            margin-bottom: 30px;
        }
        .label {
            color: #64748b;
            font-size: 10px;
            text-transform: uppercase;
            font-weight: bold;
            margin-bottom: 5px;
        }
        .value {
            color: #f1f5f9;
            font-size: 14px;
            font-weight: 600;
        }
        .status-badge {
            background: #10b981;
            color: white;
            padding: 4px 10px;
            border-radius: 20px;
            font-size: 10px;
            text-transform: uppercase;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 40px;
        }
        th {
            text-align: left;
            background: rgba(59, 130, 246, 0.1);
            color: #3b82f6;
            padding: 15px;
            font-size: 11px;
            text-transform: uppercase;
        }
        td {
            padding: 15px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.03);
            font-size: 13px;
        }
        .footer {
            margin-top: 50px;
            font-size: 10px;
            color: #475569;
            text-align: center;
        }
        .total-box {
            background: linear-gradient(to right, #1e293b, #3b82f6);
            padding: 20px;
            border-radius: 15px;
            text-align: right;
        }
    </style>
</head>
<body>

    <div class="container">
        <table class="header">
            <tr>
                <td class="company-logo">CREATIVE<span>STUDIO</span></td>
                <td class="document-type">
                    Project Completion Report<br>
                    Ref: #{{ strtoupper(substr(md5($project->id . $date), 0, 8)) }}
                </td>
            </tr>
        </table>

        <div class="info-card">
            <table width="100%" style="margin-bottom: 0; border: none;">
                <tr>
                    <td style="border: none; padding: 0;">
                        <div class="label">Project Name</div>
                        <div class="value">{{ $project->name }}</div>
                    </td>
                    <td style="border: none; padding: 0;">
                        <div class="label">Client Name</div>
                        <div class="value">{{ $project->client->name ?? 'Valued Client' }}</div>
                    </td>
                    <td style="border: none; padding: 0;">
                        <div class="label">Project Manager</div>
                        <div class="value">{{ $chef->name ?? 'N/A' }}</div>
                    </td>
                </tr>
            </table>
        </div>

        <div class="info-card" style="background: transparent;">
             <table width="100%" style="margin-bottom: 0; border: none;">
                <tr>
                    <td style="border: none; padding: 0;">
                        <div class="label">Completion Date</div>
                        <div class="value">{{ $date }}</div>
                    </td>
                    <td style="border: none; padding: 0; text-align: right;">
                        <div class="label">Status</div>
                        <span class="status-badge">{{ $project->status }}</span>
                    </td>
                </tr>
            </table>
        </div>

        <div class="label" style="margin-left: 10px;">Delivered Tasks & Milestones</div>
        <table>
            <thead>
                <tr>
                    <th>Task Description</th>
                    <th>Deadline</th>
                    <th style="text-align: right;">Status</th>
                </tr>
            </thead>
            <tbody>
                @foreach($tasks as $task)
                <tr>
                    <td>{{ $task->title }}</td>
                    <td>{{ \Carbon\Carbon::parse($task->deadline)->format('d M, Y') }}</td>
                    <td style="text-align: right; color: #10b981;">Completed</td>
                </tr>
                @endforeach
            </tbody>
        </table>

        <div class="total-box">
            <div style="color: rgba(255,255,255,0.7); font-size: 11px; text-transform: uppercase;">Total Project Budget</div>
            <div style="font-size: 28px; font-weight: 900;">{{ number_format($project->budget, 2) }} MAD</div>
        </div>

        <div class="footer">
            <p>This report confirms the successful delivery and payment of the project listed above.</p>
            <p>© {{ date('Y') }} Creative Studio ERP - Digital Signature Verified</p>
            
            <div style="margin-top: 20px; text-align: right;">
                <div style="display: inline-block; border: 2px solid #3b82f6; padding: 8px; color: #3b82f6; font-weight: bold; border-radius: 8px; transform: rotate(-3deg); font-size: 10px;">
                    PROJECT PAID<br>& DELIVERED
                </div>
            </div>
        </div>
    </div>

</body>
</html>