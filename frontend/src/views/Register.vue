<template>
  <div class="form-container">
    <h2 class="form-title">注册</h2>
    
    <div v-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </div>
    
    <div v-if="successMessage" class="success-message">
      {{ successMessage }}
    </div>
    
    <form @submit.prevent="handleRegister">
      <div class="form-group">
        <label class="form-label" for="username">用户名</label>
        <input
          id="username"
          v-model="form.username"
          type="text"
          class="form-input"
          required
          placeholder="请输入用户名"
        />
      </div>
      
      <div class="form-group">
        <label class="form-label" for="email">邮箱</label>
        <input
          id="email"
          v-model="form.email"
          type="email"
          class="form-input"
          required
          placeholder="请输入邮箱"
        />
      </div>
      
      <div class="form-group">
        <label class="form-label" for="verificationCode">验证码</label>
        <div class="code-input-group">
          <input
            id="verificationCode"
            v-model="form.verificationCode"
            type="text"
            class="form-input"
            required
            maxlength="6"
            placeholder="请输入验证码"
          />
          <button 
            type="button" 
            class="btn-code" 
            @click="sendCode"
            :disabled="codeSending || countdown > 0 || !form.email"
          >
            {{ codeButtonText }}
          </button>
        </div>
      </div>
      
      <div class="form-group">
        <label class="form-label" for="password">密码</label>
        <input
          id="password"
          v-model="form.password"
          type="password"
          class="form-input"
          required
          placeholder="请输入密码"
        />
      </div>
      
      <button type="submit" class="btn btn-primary" :disabled="loading">
        {{ loading ? '注册中...' : '注册' }}
      </button>
    </form>
    
    <div class="form-link">
      <span>已有账号？</span>
      <router-link to="/login">立即登录</router-link>
    </div>
  </div>
</template>

<script>
import { authAPI, verificationAPI } from '../services/api'

export default {
  name: 'Register',
  data() {
    return {
      form: {
        username: '',
        email: '',
        password: '',
        verificationCode: ''
      },
      loading: false,
      codeSending: false,
      countdown: 0,
      errorMessage: '',
      successMessage: ''
    }
  },
  computed: {
    codeButtonText() {
      if (this.countdown > 0) {
        return `${this.countdown}秒后重试`
      }
      return this.codeSending ? '发送中...' : '获取验证码'
    }
  },
  methods: {
    async sendCode() {
      if (!this.form.email) {
        this.errorMessage = '请先输入邮箱'
        return
      }
      
      this.codeSending = true
      this.errorMessage = ''
      
      try {
        await verificationAPI.sendCode({
          email: this.form.email,
          type: 'register'
        })
        this.successMessage = '验证码已发送，请查收邮件'
        this.startCountdown()
      } catch (error) {
        this.errorMessage = error.response?.data?.message || '发送失败'
      } finally {
        this.codeSending = false
      }
    },
    
    startCountdown() {
      this.countdown = 60
      const timer = setInterval(() => {
        this.countdown--
        if (this.countdown <= 0) {
          clearInterval(timer)
        }
      }, 1000)
    },
    
    async handleRegister() {
      this.loading = true
      this.errorMessage = ''
      this.successMessage = ''
      
      try {
        const response = await authAPI.register(this.form)
        this.successMessage = response.data.message
        
        this.form = {
          username: '',
          email: '',
          password: '',
          verificationCode: ''
        }
        
        setTimeout(() => {
          this.$router.push('/login')
        }, 2000)
      } catch (error) {
        this.errorMessage = error.response?.data?.message || '注册失败'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>