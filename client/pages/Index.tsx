import { useState, useCallback, useMemo } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

interface FormData {
  step1: {
    email: string;
  };
  step2: {
    email: string;
    verification_id: string;
    verification_code: string;
  };
  step3: {
    full_name: string;
    verification_token: string;
  };
  step4: {
    draft_id: string;
    verification_token: string;
    company_name: string;
    company_website: string;
  };
  step5: {
    verification_token: string;
    password: string;
    accept_terms: boolean;
    accept_privacy: boolean;
  };
  step6: {
    email: string;
    password: string;
  };
  step7: {
    metamask_address: string;
    metamask_name: string;
  };
}

interface StepStatus {
  loading: boolean;
  success: boolean;
  error: string | null;
}

export default function Index() {
  const [formData, setFormData] = useState<FormData>({
    step1: { email: "" },
    step2: { email: "", verification_id: "", verification_code: "" },
    step3: { full_name: "", verification_token: "" },
    step4: {
      draft_id: "",
      verification_token: "",
      company_name: "",
      company_website: "",
    },
    step5: {
      verification_token: "",
      password: "",
      accept_terms: false,
      accept_privacy: false,
    },
    step6: { email: "", password: "" },
    step7: { metamask_address: "", metamask_name: "" },
  });

  const [status, setStatus] = useState<Record<number, StepStatus>>({
    1: { loading: false, success: false, error: null },
    2: { loading: false, success: false, error: null },
    3: { loading: false, success: false, error: null },
    4: { loading: false, success: false, error: null },
    5: { loading: false, success: false, error: null },
    6: { loading: false, success: false, error: null },
    7: { loading: false, success: false, error: null },
  });

  const updateFormData = useCallback(
    <K extends keyof FormData>(step: K, data: Partial<FormData[K]>) => {
      setFormData((prev) => ({
        ...prev,
        [step]: { ...prev[step], ...data },
      }));
    },
    []
  );

  const setStepStatus = useCallback(
    (step: number, status: Partial<StepStatus>) => {
      setStatus((prev) => ({
        ...prev,
        [step]: { ...prev[step], ...status },
      }));
    },
    []
  );

  // Step 1: Send verification code
  const handleStep1 = async () => {
    setStepStatus(1, { loading: true, error: null });
    try {
      const response = await fetch(
        "https://api.larevela.com/api/v1/auth/send-verification-code",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.step1.email,
            plan: "plan_starter_monthly",
          }),
        }
      );

      if (!response.ok) throw new Error("Failed to send verification code");

      const json = await response.json();
      updateFormData("step2", {
        email: formData.step1.email,
        verification_id: json.data.verification_id,
      });
      setStepStatus(1, { loading: false, success: true });
    } catch (error) {
      setStepStatus(1, {
        loading: false,
        error: error instanceof Error ? error.message : "An error occurred",
      });
    }
  };

  // Step 2: Verify email
  const handleStep2 = async () => {
    setStepStatus(2, { loading: true, error: null });
    try {
      const response = await fetch(
        "https://api.larevela.com/api/v1/auth/verify-email",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.step2.email,
            verification_id: formData.step2.verification_id,
            verification_code: formData.step2.verification_code,
          }),
        }
      );

      if (!response.ok) throw new Error("Failed to verify email");

      const json = await response.json();
      updateFormData("step3", {
        verification_token: json.data.verification_token,
      });
      updateFormData("step5", {
        verification_token: json.data.verification_token,
      });
      setStepStatus(2, { loading: false, success: true });
    } catch (error) {
      setStepStatus(2, {
        loading: false,
        error: error instanceof Error ? error.message : "An error occurred",
      });
    }
  };

  // Step 3: Pre-register (draft)
  const handleStep3 = async () => {
    setStepStatus(3, { loading: true, error: null });
    try {
      const response = await fetch(
        "https://api.larevela.com/api/v1/auth/register/draft",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            verification_token: formData.step3.verification_token,
            full_name: formData.step3.full_name,
          }),
        }
      );

      if (!response.ok) throw new Error("Failed to pre-register");

      const json = await response.json();
      updateFormData("step4", {
        draft_id: json.data.draft_id,
        verification_token: json.data.verification_token,
      });
      updateFormData("step5", {
        verification_token: json.data.verification_token,
      });
      setStepStatus(3, { loading: false, success: true });
    } catch (error) {
      setStepStatus(3, {
        loading: false,
        error: error instanceof Error ? error.message : "An error occurred",
      });
    }
  };

  // Step 4: Register company info
  const handleStep4 = async () => {
    setStepStatus(4, { loading: true, error: null });
    try {
      const response = await fetch(
        "https://api.larevela.com/api/v1/auth/register/draft",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            draft_id: formData.step4.draft_id,
            company_name: formData.step4.company_name,
            company_website: formData.step4.company_website,
            verification_token: formData.step4.verification_token,
          }),
        }
      );

      if (!response.ok) throw new Error("Failed to register company info");

      const json = await response.json();
      updateFormData("step5", {
        draft_id: json.data.draft_id,
        verification_token: json.data.verification_token,
      });
      setStepStatus(4, { loading: false, success: true });
    } catch (error) {
      setStepStatus(4, {
        loading: false,
        error: error instanceof Error ? error.message : "An error occurred",
      });
    }
  };

  // Step 5: Set password and complete registration
  const handleStep5 = async () => {
    setStepStatus(5, { loading: true, error: null });
    try {
      const response = await fetch(
        "https://api.larevela.com/api/v1/auth/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            verification_token: formData.step5.verification_token,
            password: formData.step5.password,
            accept_terms: true,
          }),
        }
      );

      if (!response.ok) throw new Error("Failed to complete registration");

      setStepStatus(5, { loading: false, success: true });
    } catch (error) {
      setStepStatus(5, {
        loading: false,
        error: error instanceof Error ? error.message : "An error occurred",
      });
    }
  };

  // Step 6: Login
  const handleStep6 = async () => {
    setStepStatus(6, { loading: true, error: null });
    try {
      const response = await fetch(
        "https://api.larevela.com/api/v1/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.step6.email,
            password: formData.step6.password,
            remember_me: false,
            device_label: "PC",
          }),
        }
      );

      if (!response.ok) throw new Error("Failed to login");

      setStepStatus(6, { loading: false, success: true });
    } catch (error) {
      setStepStatus(6, {
        loading: false,
        error: error instanceof Error ? error.message : "An error occurred",
      });
    }
  };

  // Step 7: Connect MetaMask
  const handleStep7 = async () => {
    setStepStatus(7, { loading: true, error: null });
    try {
      if (!window.ethereum) {
        throw new Error("MetaMask not installed");
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const address = accounts[0];
      updateFormData("step7", { metamask_address: address });

      // Get ENS name if available
      try {
        const provider = new (window as any).ethers.providers.Web3Provider(
          window.ethereum
        );
        const name = await provider.lookupAddress(address);
        if (name) {
          updateFormData("step7", { metamask_name: name });
        }
      } catch {
        // ENS lookup failed, that's okay
      }

      setStepStatus(7, { loading: false, success: true });
    } catch (error) {
      setStepStatus(7, {
        loading: false,
        error: error instanceof Error ? error.message : "Failed to connect MetaMask",
      });
    }
  };

  const StepCard = useCallback(
    ({
      title,
      subtitle,
      children,
      stepNum,
    }: {
      title: string;
      subtitle: string;
      children: React.ReactNode;
      stepNum: number;
    }) => {
      const s = status[stepNum];
      return (
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              {s.success && <CheckCircle2 className="w-5 h-5 text-green-600" />}
              {title}
            </h3>
            <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
          </div>
          {children}
          {s.error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded flex gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{s.error}</p>
            </div>
          )}
        </div>
      );
    },
    [status]
  );

  const FormField = useCallback(
    ({
      label,
      placeholder,
      value,
      onChange,
      type = "text",
    }: {
      label: string;
      placeholder: string;
      value: string;
      onChange: (value: string) => void;
      type?: string;
    }) => (
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-4 py-2 bg-gray-100 border border-gray-200 rounded text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:bg-white transition"
        />
      </div>
    ),
    []
  );

  const SubmitButton = useCallback(
    ({
      onClick,
      label,
      stepNum,
    }: {
      onClick: () => void;
      label: string;
      stepNum: number;
    }) => {
      const s = status[stepNum];
      const disabled = s.loading || s.success;

      return (
        <button
          onClick={onClick}
          disabled={disabled}
          className="inline-flex items-center gap-2 px-6 py-2 bg-black text-white font-medium rounded hover:bg-gray-800 disabled:opacity-60 disabled:cursor-not-allowed transition"
        >
          {s.loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {label}
        </button>
      );
    },
    [status]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-purple-50 to-purple-100 py-12 px-4 overflow-x-hidden" style={{ scrollBehavior: 'auto' }}>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900">注册,鉴权,链接钱包</h1>
          <p className="text-gray-600 mt-2">所有步骤可独立完成</p>
        </div>

        {/* Step 1: Send Verification Code */}
        <StepCard
          stepNum={1}
          title="步骤 1: 发送验证码"
          subtitle="向您的电子邮件地址发送验证码"
        >
          <div className="space-y-4">
            <FormField
              label="邮箱地址"
              placeholder="your@email.com"
              value={formData.step1.email}
              onChange={(value) => updateFormData("step1", { email: value })}
            />
            <SubmitButton
              onClick={handleStep1}
              label="发送验证码"
              stepNum={1}
            />
          </div>
        </StepCard>

        {/* Step 2: Verify Email */}
        <StepCard
          stepNum={2}
          title="步骤 2: 验证邮箱"
          subtitle="输入您收到的验证码进行验证"
        >
          <div className="space-y-4">
            <FormField
              label="邮箱地址"
              placeholder="your@email.com"
              value={formData.step2.email}
              onChange={(value) => updateFormData("step2", { email: value })}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                label="验证 ID"
                placeholder="从第一步获取"
                value={formData.step2.verification_id}
                onChange={(value) =>
                  updateFormData("step2", { verification_id: value })
                }
              />
              <FormField
                label="验证码"
                placeholder="请输入验证码"
                value={formData.step2.verification_code}
                onChange={(value) =>
                  updateFormData("step2", { verification_code: value })
                }
              />
            </div>
            <SubmitButton onClick={handleStep2} label="验证邮箱" stepNum={2} />
          </div>
        </StepCard>

        {/* Step 3: Pre-register */}
        <StepCard
          stepNum={3}
          title="步骤 3: 预注册"
          subtitle="输入您的姓名进行预注册"
        >
          <div className="space-y-4">
            <FormField
              label="验证令牌"
              placeholder="从第二步获取"
              value={formData.step3.verification_token}
              onChange={(value) =>
                updateFormData("step3", { verification_token: value })
              }
            />
            <FormField
              label="姓名"
              placeholder="请输入您的姓名"
              value={formData.step3.full_name}
              onChange={(value) =>
                updateFormData("step3", { full_name: value })
              }
            />
            <SubmitButton
              onClick={handleStep3}
              label="验证"
              stepNum={3}
            />
          </div>
        </StepCard>

        {/* Step 4: Register Company Info */}
        <StepCard
          stepNum={4}
          title="步骤 4: 公司信息"
          subtitle="输入您的公司信息"
        >
          <div className="space-y-4">
            <FormField
              label="验证令牌"
              placeholder="从第二步获取"
              value={formData.step4.verification_token}
              onChange={(value) =>
                updateFormData("step4", { verification_token: value })
              }
            />
            <FormField
              label="草稿 ID"
              placeholder="从第三步获取"
              value={formData.step4.draft_id}
              onChange={(value) =>
                updateFormData("step4", { draft_id: value })
              }
            />
            <FormField
              label="公司名称"
              placeholder="请输入公司名称"
              value={formData.step4.company_name}
              onChange={(value) =>
                updateFormData("step4", { company_name: value })
              }
            />
            <FormField
              label="公司网址"
              placeholder="https://example.com"
              value={formData.step4.company_website}
              onChange={(value) =>
                updateFormData("step4", { company_website: value })
              }
            />
            <SubmitButton
              onClick={handleStep4}
              label="验证"
              stepNum={4}
            />
          </div>
        </StepCard>

        {/* Step 5: Set Password */}
        <StepCard
          stepNum={5}
          title="步骤 5: 设置密码"
          subtitle="设置您的密码完成注册"
        >
          <div className="space-y-4">
            <FormField
              label="验证令牌"
              placeholder="从第二步获取"
              value={formData.step5.verification_token}
              onChange={(value) =>
                updateFormData("step5", { verification_token: value })
              }
            />
            <FormField
              label="密码"
              placeholder="请输入密码"
              type="password"
              value={formData.step5.password}
              onChange={(value) =>
                updateFormData("step5", { password: value })
              }
            />
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.step5.accept_terms}
                  onChange={(e) =>
                    updateFormData("step5", { accept_terms: e.target.checked })
                  }
                  className="w-4 h-4 rounded border-gray-300 focus:ring-black"
                />
                <span className="text-sm text-gray-700">
                  我同意服务条款
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.step5.accept_privacy}
                  onChange={(e) =>
                    updateFormData("step5", { accept_privacy: e.target.checked })
                  }
                  className="w-4 h-4 rounded border-gray-300 focus:ring-black"
                />
                <span className="text-sm text-gray-700">
                  我同意隐私政策
                </span>
              </label>
            </div>
            <SubmitButton
              onClick={handleStep5}
              label="完成注册"
              stepNum={5}
            />
          </div>
        </StepCard>

        {/* Step 6: Login */}
        <StepCard
          stepNum={6}
          title="步骤 6: 登录"
          subtitle="使用您的凭证登录"
        >
          <div className="space-y-4">
            <FormField
              label="邮箱地址"
              placeholder="your@email.com"
              value={formData.step6.email}
              onChange={(value) => updateFormData("step6", { email: value })}
            />
            <FormField
              label="密码"
              placeholder="请输入密码"
              type="password"
              value={formData.step6.password}
              onChange={(value) =>
                updateFormData("step6", { password: value })
              }
            />
            <SubmitButton onClick={handleStep6} label="登录" stepNum={6} />
          </div>
        </StepCard>

        {/* Step 7: Connect MetaMask */}
        <StepCard
          stepNum={7}
          title="步骤 7: 连接 MetaMask"
          subtitle="连接您的 MetaMask 钱包"
        >
          <div className="space-y-4">
            <SubmitButton
              onClick={handleStep7}
              label="连接 MetaMask"
              stepNum={7}
            />
            {status[7].success && formData.step7.metamask_address && (
              <div className="p-4 bg-green-50 border border-green-200 rounded">
                <p className="text-sm font-medium text-green-900 mb-2">
                  连接成功！
                </p>
                <p className="text-sm text-green-700 break-all">
                  地址: {formData.step7.metamask_address}
                </p>
                {formData.step7.metamask_name && (
                  <p className="text-sm text-green-700 mt-1">
                    名称: {formData.step7.metamask_name}
                  </p>
                )}
              </div>
            )}
          </div>
        </StepCard>

        {/* Footer */}
        <div className="mt-12 text-center text-gray-600">
          <p className="text-sm">
            需要帮助？ <a href="#" className="text-black font-medium hover:underline">
              联系支持
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

declare global {
  interface Window {
    ethereum?: any;
  }
}
