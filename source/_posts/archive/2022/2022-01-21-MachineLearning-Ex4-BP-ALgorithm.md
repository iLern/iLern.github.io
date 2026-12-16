---
title: MachineLearning Ex4 BP ALgorithm
date: 2022-01-21 00:00:00
permalink: /2022/01/21/MachineLearning-Ex4-BP-ALgorithm/
section: 技术
tags:
- 机器学习
math: true
---

实现反向传播算法实现手写数字识别

![image-20220121201654046](/assets/media/bf28348749dc99481f.png)

每一个数字是一个<span class="tex">$20 &#92;times 20$</span>像素的灰度图片, 展开输入为<span class="tex">$400$</span>维列向量, 输出为一个数字, 一共<span class="tex">$5000$</span>组数据作为训练集.

## 数据结构

![image-20220121202351298](/assets/media/3dafe7c69a80be044a.png)

- <span class="tex">$J$</span> 是代价函数<span class="tex">$J(&#92;Theta)$</span>​的值, 定义



<div class="formula">\[J = J(\Theta) = \frac{1}{m}\sum_{i = 1}^m\sum_{k=1}^K \left[-y_k^{(i)} \log(h_{\theta}(x^{i})_k)  - (1-y_k^{(i)}) \log(1-h_\theta(x^{i})_k) \right] + \frac{\lambda}{2m}\left[\sum_{j=1}^{25}\sum_{k=1}^{400}(\Theta_{jk}^{(1)})^2 + \sum_{j=1}^{25}\sum_{k=1}^{400}(\Theta_{jk}^{(2)})^2\right]\]</div>



  - <span class="tex">$i$</span>是第<span class="tex">$i$</span>组数据, <span class="tex">$k$</span>是第<span class="tex">$k$</span>个标签, <span class="tex">$h&#95;{&#92;theta}$</span>是输出层的值
  - 第二项是正则化项, 目的是防止过拟合. 简单地说，就是在代价函数后面加一个小尾巴**惩罚项**，比如在线性回归函数中：<span class="tex">$&#92;displaystyle J(&#92;theta) = &#92;frac{1}{2m}&#92;left&#91;&#92;sum&#95;{i=1}^m(h(x&#95;i) - y&#95;i)^2 + &#92;frac{&#92;lambda}{2m} &#92;theta^2&#92;right&#93;$</span>其中 <span class="tex">$&#92;lambda$</span> 称为惩罚项系数。小尾巴前面那项是我们原本的代价函数，现在加上了惩罚项后，我们要使得代价函数最小，则后面的小尾巴也必须要小，小尾巴小的话，那么 <span class="tex">$&#92;theta$</span> 就不能太大，如果 <span class="tex">$&#92;theta$</span> 很小的话，那么那个 <span class="tex">$&#92;theta$</span> 所在的项就接近于0了，也就可以近似地看成没有了那个特征。
- <span class="tex">$&#92;Theta^{(1)}$</span>是输入层到隐层中每条线的权值, <span class="tex">$25$</span>行 <span class="tex">$401$</span>列, 因为输入层有<span class="tex">$400$</span>个节点, 隐藏层有<span class="tex">$25$</span>个节点
- <span class="tex">$&#92;Theta^{(2)}$</span>是隐层到输出层中每条线的权值, <span class="tex">$10$</span>行 <span class="tex">$26$</span>列, 因为隐藏层有 <span class="tex">$25$</span> 个节点, 输出层有 <span class="tex">$10$</span> 个节点
- <span class="tex">$X$</span>是所有训练集, 一组数据是一个行向量

![image-20220121205233974](/assets/media/db3c0f6407e05ba033.png)

## 代码



~~~matlab
% nnCostFunction.m

function [J grad] = nnCostFunction(nn_params, ...
                                   input_layer_size, ...
                                   hidden_layer_size, ...
                                   num_labels, ...
                                   X, y, lambda)
%NNCOSTFUNCTION Implements the neural network cost function for a two layer
%neural network which performs classification
%   [J grad] = NNCOSTFUNCTON(nn_params, hidden_layer_size, num_labels, ...
%   X, y, lambda) computes the cost and gradient of the neural network. The
%   parameters for the neural network are "unrolled" into the vector
%   nn_params and need to be converted back into the weight matrices. 
% 
%   The returned parameter grad should be a "unrolled" vector of the
%   partial derivatives of the neural network.
%

% Reshape nn_params back into the parameters Theta1 and Theta2, the weight matrices
% for our 2 layer neural network
Theta1 = reshape(nn_params(1:hidden_layer_size * (input_layer_size + 1)), ...
                 hidden_layer_size, (input_layer_size + 1));

Theta2 = reshape(nn_params((1 + (hidden_layer_size * (input_layer_size + 1))):end), ...
                 num_labels, (hidden_layer_size + 1));


% Setup some useful variables
% 训练集的大小
m = size(X, 1);
         
% You need to return the following variables correctly 
J = 0;
Theta1_grad = zeros(size(Theta1));
Theta2_grad = zeros(size(Theta2));

% ====================== YOUR CODE HERE ======================
% Instructions: You should complete the code by working through the
%               following parts.
%
% Part 1: Feedforward the neural network and return the cost in the
%         variable J. After implementing Part 1, you can verify that your
%         cost function computation is correct by verifying the cost
%         computed in ex4.m
%
% Part 2: Implement the backpropagation algorithm to compute the gradients
%         Theta1_grad and Theta2_grad. You should return the partial derivatives of
%         the cost function with respect to Theta1 and Theta2 in Theta1_grad and
%         Theta2_grad, respectively. After implementing Part 2, you can check
%         that your implementation is correct by running checkNNGradients
%
%         Note: The vector y passed into the function is a vector of labels
%               containing values from 1..K. You need to map this vector into a 
%               binary vector of 1's and 0's to be used with the neural network
%               cost function.
%
%         Hint: We recommend implementing backpropagation using a for-loop
%               over the training examples if you are implementing it for the 
%               first time.
%
% Part 3: Implement regularization with the cost function and gradients.
%
%         Hint: You can implement this around the code for
%               backpropagation. That is, you can compute the gradients for
%               the regularization separately and then add them to Theta1_grad
%               and Theta2_grad from Part 2.

for i = 1:m % m组训练数据
  a1 = [1; X(i, :)']; % a1 (401 * 1)

  z2 = Theta1 * a1; % Theta1 (25 * 401) a1 (401 * 1) z2 (25 * 1)
  a2 = [1; sigmoid(z2)]; % a2 (26 * 1)

  z3 = Theta2 * a2; % Theta2 (10 * 26) a2 (26 * 1) z3 (10 * 1)
  h = sigmoid(z3);

  yy = zeros(num_labels, 1);
  yy(y(i)) = 1;
  
  for k = 1:num_labels
    J = J + (-yy(k) * log(h(k)) - ((1 - yy(k)) * log(1 - h(k))));
  endfor
endfor

J = J * (1 / m);

% -------------------------------------------------------------

oldTheta1 = Theta1(:, 2:end);
oldTheta2 = Theta2(:, 2:end);
J = J + (lambda / (2 * m)) * (trace(oldTheta1 * oldTheta1') + trace(oldTheta2 * oldTheta2'));

% -------------------------------------------------------------

for t = 1:m
  a1 = [1; X(t, :)']; % a1 (401 * 1)

  z2 = Theta1 * a1; % Theta1 (25 * 401) a1 (401 * 1) z2 (25 * 1)
  a2 = [1; sigmoid(z2)]; % a2 (26 * 1)

  z3 = Theta2 * a2; % Theta2 (10 * 26) a2 (26 * 1) z3 (10 * 1)
  a3 = sigmoid(z3); % a3 10 * 1

  yy = zeros(num_labels, 1);
  yy(y(t)) = 1;

  delta3 = a3 - yy; % delta3 10 * 1

  % delta2 = Theta2(:, 2 : end)' * delta3;
  delta2 = Theta2' * delta3;
  delta2 = delta2(2:end);
  delta2 = delta2 .* sigmoidGradient(z2); % Theta2' 26 * 10 delta3 10 * 1 z2 25 * 1

  Theta1_grad = Theta1_grad + delta2 * a1';
  Theta2_grad = Theta2_grad + delta3 * a2';
endfor

Theta1_grad = Theta1_grad ./ m;
Theta2_grad = Theta2_grad ./ m;

% -------------------------------------------------------------

Theta1(:, 1) = 0;
Theta2(:, 1) = 0;
Theta1_grad = Theta1_grad + (lambda / m) * Theta1;
Theta2_grad = Theta2_grad + (lambda / m) * Theta2;

% =========================================================================

% Unroll gradients
grad = [Theta1_grad(:) ; Theta2_grad(:)];


end
~~~





~~~matlab
% sigmoidGradient

function g = sigmoidGradient(z)
%SIGMOIDGRADIENT returns the gradient of the sigmoid function
%evaluated at z
%   g = SIGMOIDGRADIENT(z) computes the gradient of the sigmoid function
%   evaluated at z. This should work regardless if z is a matrix or a
%   vector. In particular, if z is a vector or matrix, you should return
%   the gradient for each element.

g = zeros(size(z));

% ====================== YOUR CODE HERE ======================
% Instructions: Compute the gradient of the sigmoid function evaluated at
%               each value of z (z can be a matrix, vector or scalar).

g = sigmoid(z) .* (1 - sigmoid(z));
% =============================================================
end
~~~





~~~matlab
% randInitalizeWeights.m

function W = randInitializeWeights(L_in, L_out)
%RANDINITIALIZEWEIGHTS Randomly initialize the weights of a layer with L_in
%incoming connections and L_out outgoing connections
%   W = RANDINITIALIZEWEIGHTS(L_in, L_out) randomly initializes the weights 
%   of a layer with L_in incoming connections and L_out outgoing 
%   connections. 
%
%   Note that W should be set to a matrix of size(L_out, 1 + L_in) as
%   the first column of W handles the "bias" terms
%

% You need to return the following variables correctly 
W = zeros(L_out, 1 + L_in);

% ====================== YOUR CODE HERE ======================
% Instructions: Initialize W randomly so that we break the symmetry while
%               training the neural network.
%
% Note: The first column of W corresponds to the parameters for the bias unit
%


epsilon_init = 0.12
W = rand(L_out + L_in) * 2 * epsilon_init - epsilon_init;

% =========================================================================

end
~~~
