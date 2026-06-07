-- ENUM types
CREATE TYPE user_role AS ENUM ('user', 'super_admin');
CREATE TYPE plan_type AS ENUM ('free', 'starter', 'pro', 'business');
CREATE TYPE sub_status AS ENUM ('active', 'expired', 'cancelled');
CREATE TYPE wa_status AS ENUM ('connected', 'disconnected', 'scanning');
CREATE TYPE msg_role AS ENUM ('user', 'assistant');
CREATE TYPE msg_type AS ENUM ('text','image','video','audio','document');
CREATE TYPE kb_type AS ENUM ('text','faq','file','url');
CREATE TYPE notif_type AS ENUM ('credit_low','credit_empty','sub_expired','wa_disconnected','ai_error');
CREATE TYPE credit_tx_type AS ENUM ('topup','usage','bonus','rollover');

-- TABLE: profiles (extend auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT UNIQUE NOT NULL,
  role user_role DEFAULT 'user',
  plan plan_type DEFAULT 'free',
  credits_balance INTEGER DEFAULT 30,
  avatar_url TEXT,
  two_factor_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE: subscriptions
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  plan plan_type NOT NULL,
  status sub_status DEFAULT 'active',
  messages_quota INTEGER NOT NULL,
  messages_used INTEGER DEFAULT 0,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  midtrans_order_id TEXT,
  midtrans_transaction_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE: credit_transactions
CREATE TABLE credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  type credit_tx_type NOT NULL,
  description TEXT,
  expired_at TIMESTAMPTZ,
  midtrans_order_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE: wa_numbers
CREATE TABLE wa_numbers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  phone_number TEXT NOT NULL,
  display_name TEXT,
  waha_session_id TEXT UNIQUE,
  status wa_status DEFAULT 'disconnected',
  connected_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE: ai_agents
CREATE TABLE ai_agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  wa_number_id UUID REFERENCES wa_numbers(id) ON DELETE SET NULL,
  name TEXT NOT NULL DEFAULT 'AI Agent',
  ai_model TEXT DEFAULT 'gemini-1.5-flash',
  system_prompt TEXT,
  is_active BOOLEAN DEFAULT false,
  temperature FLOAT DEFAULT 0.7,
  max_tokens INTEGER DEFAULT 500,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE: knowledge_base
CREATE TABLE knowledge_base (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL REFERENCES ai_agents(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type kb_type NOT NULL,
  title TEXT,
  content TEXT,
  file_url TEXT,
  source_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE: conversations
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wa_number_id UUID NOT NULL REFERENCES wa_numbers(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  contact_phone TEXT NOT NULL,
  contact_name TEXT,
  last_message TEXT,
  last_message_at TIMESTAMPTZ DEFAULT NOW(),
  unread_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE: messages
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  waha_message_id TEXT,
  role msg_role NOT NULL,
  content TEXT,
  type msg_type DEFAULT 'text',
  media_url TEXT,
  tokens_used INTEGER DEFAULT 0,
  is_ai_reply BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE: audit_logs
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id TEXT,
  metadata JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE: notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type notif_type NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE: api_keys
CREATE TABLE api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  model_provider TEXT NOT NULL,
  encrypted_key TEXT NOT NULL,
  iv TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: Enable on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE wa_numbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is super admin
CREATE OR REPLACE FUNCTION is_super_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles WHERE id = user_id AND role = 'super_admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS POLICIES: profiles
CREATE POLICY "Profiles select policy" ON profiles FOR SELECT USING (auth.uid() = id OR is_super_admin(auth.uid()));
CREATE POLICY "Profiles update policy" ON profiles FOR UPDATE USING (auth.uid() = id OR is_super_admin(auth.uid()));

-- RLS POLICIES: subscriptions
CREATE POLICY "Subscriptions select policy" ON subscriptions FOR SELECT USING (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "Subscriptions insert policy" ON subscriptions FOR INSERT WITH CHECK (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "Subscriptions update policy" ON subscriptions FOR UPDATE USING (auth.uid() = user_id OR is_super_admin(auth.uid()));

-- RLS POLICIES: credit_transactions
CREATE POLICY "Credit transactions select policy" ON credit_transactions FOR SELECT USING (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "Credit transactions insert policy" ON credit_transactions FOR INSERT WITH CHECK (auth.uid() = user_id OR is_super_admin(auth.uid()));

-- RLS POLICIES: wa_numbers
CREATE POLICY "WA numbers select policy" ON wa_numbers FOR SELECT USING (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "WA numbers insert policy" ON wa_numbers FOR INSERT WITH CHECK (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "WA numbers update policy" ON wa_numbers FOR UPDATE USING (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "WA numbers delete policy" ON wa_numbers FOR DELETE USING (auth.uid() = user_id OR is_super_admin(auth.uid()));

-- RLS POLICIES: ai_agents
CREATE POLICY "AI agents select policy" ON ai_agents FOR SELECT USING (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "AI agents insert policy" ON ai_agents FOR INSERT WITH CHECK (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "AI agents update policy" ON ai_agents FOR UPDATE USING (auth.uid() = user_id OR is_super_admin(auth.uid()));

-- RLS POLICIES: knowledge_base
CREATE POLICY "Knowledge base select policy" ON knowledge_base FOR SELECT USING (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "Knowledge base insert policy" ON knowledge_base FOR INSERT WITH CHECK (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "Knowledge base update policy" ON knowledge_base FOR UPDATE USING (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "Knowledge base delete policy" ON knowledge_base FOR DELETE USING (auth.uid() = user_id OR is_super_admin(auth.uid()));

-- RLS POLICIES: conversations
CREATE POLICY "Conversations select policy" ON conversations FOR SELECT USING (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "Conversations insert policy" ON conversations FOR INSERT WITH CHECK (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "Conversations update policy" ON conversations FOR UPDATE USING (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "Conversations delete policy" ON conversations FOR DELETE USING (auth.uid() = user_id OR is_super_admin(auth.uid()));

-- RLS POLICIES: messages
CREATE POLICY "Messages select policy" ON messages FOR SELECT USING (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "Messages insert policy" ON messages FOR INSERT WITH CHECK (auth.uid() = user_id OR is_super_admin(auth.uid()));

-- RLS POLICIES: audit_logs
CREATE POLICY "Audit logs select policy" ON audit_logs FOR SELECT USING (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "Audit logs insert policy" ON audit_logs FOR INSERT WITH CHECK (auth.uid() = user_id OR is_super_admin(auth.uid()));

-- RLS POLICIES: notifications
CREATE POLICY "Notifications select policy" ON notifications FOR SELECT USING (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "Notifications update policy" ON notifications FOR UPDATE USING (auth.uid() = user_id OR is_super_admin(auth.uid()));

-- RLS POLICIES: api_keys
CREATE POLICY "API keys select policy" ON api_keys FOR SELECT USING (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "API keys insert policy" ON api_keys FOR INSERT WITH CHECK (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "API keys update policy" ON api_keys FOR UPDATE USING (auth.uid() = user_id OR is_super_admin(auth.uid()));
CREATE POLICY "API keys delete policy" ON api_keys FOR DELETE USING (auth.uid() = user_id OR is_super_admin(auth.uid()));


-- FUNCTION & TRIGGER: Auto-create profile and subscription on auth.users registration
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert profile
  INSERT INTO public.profiles (id, email, full_name, role, plan, credits_balance)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    'user',
    'free',
    30
  );

  -- Auto-create free subscription (expires in 3 days)
  INSERT INTO public.subscriptions (user_id, plan, status, messages_quota, expires_at)
  VALUES (
    NEW.id,
    'free',
    'active',
    30,
    NOW() + INTERVAL '3 days'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Indexes for performance
CREATE INDEX idx_messages_conversation ON messages(conversation_id, created_at DESC);
CREATE INDEX idx_conversations_user ON conversations(user_id, last_message_at DESC);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id, created_at DESC);
